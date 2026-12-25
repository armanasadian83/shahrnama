import { applyDecorators } from '@nestjs/common';
import { PartialType } from '@nestjs/mapped-types';
import { Transform, Type } from 'class-transformer';
import {
  ArrayMaxSize, IsArray, IsBoolean, IsIn, IsInt, IsNumber, IsObject, IsString, Length, Matches, Max, MaxLength, Min,
  ValidateIf, ValidateNested,
} from 'class-validator';
import {
  formats, reviewStatuses, statuses, type Format, type ListingData, type Promotion, type ReviewStatus, type Status,
} from './listing-data';

const maxPrice = 1_000_000_000_000;
const cityIdPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const imageReference = /^(?:\/media\/(?:[\w-]+\/)*[\w-]+\.(?:avif|gif|jpe?g|png|webp)|https:\/\/[^\s\\]+)$/i;

function RequiredText(max: number) {
  return applyDecorators(
    Transform(({ value }) => typeof value === 'string' ? value.trim() : value),
    IsString(),
    Length(1, max),
  );
}

class PricesInput {
  @IsInt()
  @Min(1)
  @Max(maxPrice)
  month!: number;

  @IsInt()
  @Min(1)
  @Max(maxPrice)
  year!: number;
}

class PromotionInput implements Promotion {
  @ValidateIf((_, value) => value !== undefined)
  @IsBoolean()
  urgent?: boolean;

  @ValidateIf((_, value) => value !== undefined)
  @IsInt()
  @Min(1)
  @Max(maxPrice)
  monthlyListPrice?: number;
}

export class ListingQuery {
  @ValidateIf((_, value) => value !== undefined)
  @Matches(cityIdPattern)
  @MaxLength(80)
  cityId?: string;
}

export class CreateListingInput implements ListingData {
  @IsIn(formats)
  type!: Format;

  @RequiredText(120)
  title!: string;

  @RequiredText(100)
  city!: string;

  @Matches(cityIdPattern)
  @MaxLength(80)
  cityId!: string;

  @RequiredText(250)
  address!: string;

  @IsNumber()
  @Min(24)
  @Max(40)
  lat!: number;

  @IsNumber()
  @Min(43)
  @Max(64)
  lng!: number;

  @ValidateIf((_, value) => value !== undefined)
  @IsIn(statuses)
  status?: Status;

  @RequiredText(60)
  size!: string;

  @RequiredText(120)
  lighting!: string;

  @IsObject()
  @ValidateNested()
  @Type(() => PricesInput)
  prices!: PricesInput;

  @IsArray()
  @ArrayMaxSize(8)
  @Matches(imageReference, { each: true })
  @MaxLength(2048, { each: true })
  images!: string[];

  @ValidateIf((_, value) => value !== undefined && value !== null)
  @IsObject()
  @ValidateNested()
  @Type(() => PromotionInput)
  promotion?: PromotionInput | null;
}

export class UpdateListingInput extends PartialType(CreateListingInput, { skipNullProperties: false }) {
  @ValidateIf((_, value) => value !== undefined)
  @IsIn(reviewStatuses)
  reviewStatus?: ReviewStatus;
}
