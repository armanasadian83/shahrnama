import {
  BadRequestException, Body, Controller, Get, Injectable, Module, NotFoundException, Param, Patch, Post, Query, Req,
  UseGuards,
} from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { AdminGuard, AuthModule, SessionGuard, type AuthenticatedRequest } from './auth';
import { Database } from './database';
import { userFields, userFromRow, type Role, type User, type UserRow } from './identity';
import { CreateListingInput, ListingQuery, UpdateListingInput } from './listing-input';
import {
  insertListingSql, listingFromRow, listingValues, managedListingFromRow, type ListingData, type ListingRow,
  type ReviewStatus,
} from './listing-data';
import { isMatchingCity } from './locations';

const submittedByFields = `
  CASE WHEN submitter.id IS NOT NULL THEN json_build_object(
    'id', submitter.id, 'name', submitter.name, 'phone', submitter.phone, 'email', submitter.email
  ) END AS submitted_by_user
`;

function isValidImage(image: string) {
  if (image.startsWith('/media/')) return true;
  try {
    const url = new URL(image);
    return url.protocol === 'https:' && url.hostname && !url.username && !url.password;
  } catch {
    return false;
  }
}

function validateListing(listing: ListingData) {
  if (!isMatchingCity(listing.cityId, listing.city, listing.lat, listing.lng)) {
    throw new BadRequestException('Select a known city and place the pin within 30 km of its center.');
  }
  const originalPrice = listing.promotion?.monthlyListPrice;
  if (originalPrice !== undefined && originalPrice <= listing.prices.month) {
    throw new BadRequestException('The original monthly price must exceed the advertised price.');
  }
  if (!listing.images.every(isValidImage)) {
    throw new BadRequestException('Each image must be a local media path or a valid HTTPS URL.');
  }
}

@Injectable()
class ListingsService {
  constructor(private readonly db: Database) {}

  async published({ cityId }: ListingQuery) {
    const result = await this.db.query<ListingRow>(
      cityId
        ? "SELECT * FROM listings WHERE review_status = 'published' AND city_id = $1 ORDER BY created_at DESC, id"
        : "SELECT * FROM listings WHERE review_status = 'published' ORDER BY created_at DESC, id",
      cityId ? [cityId] : [],
    );
    return result.rows.map(listingFromRow);
  }

  async listForAdmin() {
    const result = await this.db.query<ListingRow>(`
      SELECT listings.*, ${submittedByFields} FROM listings
      LEFT JOIN users submitter ON submitter.id = listings.submitted_by
      ORDER BY (listings.review_status = 'pending') DESC, listings.created_at DESC, listings.id
    `);
    return result.rows.map(managedListingFromRow);
  }

  async listForSubmitter(viewer: User) {
    const result = await this.db.query<ListingRow>(`
      SELECT * FROM listings WHERE submitted_by = $1 ORDER BY created_at DESC, id
    `, [viewer.id]);
    return result.rows.map((row) => managedListingFromRow({ ...row, submitted_by_user: viewer }));
  }

  async create(input: CreateListingInput, reviewStatus: ReviewStatus, viewer: User) {
    const submittedBy = reviewStatus === 'pending' ? viewer.id : null;
    const reviewer = reviewStatus === 'published' ? viewer.id : null;
    const listing = reviewStatus === 'pending' ? { ...input, status: 'available' as const } : input;
    validateListing(listing);
    const result = await this.db.query<ListingRow>(
      insertListingSql + ' RETURNING *',
      listingValues(randomUUID(), listing, reviewStatus, submittedBy, reviewer),
    );
    return managedListingFromRow({ ...result.rows[0], submitted_by_user: submittedBy ? viewer : null });
  }

  update(id: string, input: UpdateListingInput, viewer: User) {
    return this.db.transaction(async (client) => {
      const current = await client.query<ListingRow>(`
        SELECT listings.*, ${submittedByFields} FROM listings
        LEFT JOIN users submitter ON submitter.id = listings.submitted_by
        WHERE listings.id = $1 FOR UPDATE OF listings
      `, [id]);
      const row = current.rows[0];
      if (!row) throw new NotFoundException('Listing not found.');

      const listing = { ...listingFromRow(row), ...input };
      validateListing(listing);
      const reviewStatus = input.reviewStatus ?? row.review_status;
      const reviewer = input.reviewStatus && reviewStatus !== row.review_status ? viewer.id : null;
      const result = await client.query<ListingRow>(`
        UPDATE listings SET
          type = $2, title = $3, city = $4, city_id = $5, address = $6, lat = $7, lng = $8,
          status = $9, size = $10, lighting = $11, monthly_price = $12, yearly_price = $13,
          images = $14, urgent = $15, monthly_list_price = $16, review_status = $17,
          submitted_by = $18, reviewed_by = coalesce($19::uuid, reviewed_by),
          reviewed_at = CASE WHEN $19::uuid IS NOT NULL THEN now() ELSE reviewed_at END,
          updated_at = now()
        WHERE id = $1
        RETURNING *
      `, listingValues(id, listing, reviewStatus, row.submitted_by, reviewer));
      return managedListingFromRow({ ...result.rows[0], submitted_by_user: row.submitted_by_user });
    });
  }
}

@Controller('listings')
class PublicListingsController {
  constructor(private readonly listings: ListingsService) {}

  @Get()
  list(@Query() query: ListingQuery) {
    return this.listings.published(query);
  }
}

@UseGuards(AdminGuard)
@Controller('admin')
class AdminController {
  constructor(private readonly listings: ListingsService, private readonly db: Database) {}

  @Get('listings')
  list() {
    return this.listings.listForAdmin();
  }

  @Post('listings')
  create(@Body() input: CreateListingInput, @Req() request: AuthenticatedRequest) {
    return this.listings.create(input, 'published', request.viewer);
  }

  @Patch('listings/:id')
  update(@Param('id') id: string, @Body() input: UpdateListingInput, @Req() request: AuthenticatedRequest) {
    return this.listings.update(id, input, request.viewer);
  }

  @Get('users')
  users() {
    return this.people('customer');
  }

  @Get('admins')
  admins() {
    return this.people('admin');
  }

  private async people(role: Role) {
    const result = await this.db.query<UserRow>(`
      SELECT ${userFields} FROM users WHERE role = $1 ORDER BY created_at DESC, id
    `, [role]);
    return result.rows.map(userFromRow);
  }
}

@UseGuards(SessionGuard)
@Controller('submissions')
class SubmissionsController {
  constructor(private readonly listings: ListingsService) {}

  @Get('mine')
  mine(@Req() request: AuthenticatedRequest) {
    return this.listings.listForSubmitter(request.viewer);
  }

  @Post()
  create(@Body() input: CreateListingInput, @Req() request: AuthenticatedRequest) {
    return this.listings.create(input, 'pending', request.viewer);
  }
}

@Module({
  imports: [AuthModule],
  controllers: [AdminController, PublicListingsController, SubmissionsController],
  providers: [ListingsService],
})
export class ListingsModule {}
