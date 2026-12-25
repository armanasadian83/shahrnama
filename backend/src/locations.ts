import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

type City = { id: string; name: string; lat: number; lng: number };

const provinces = JSON.parse(readFileSync(resolve(__dirname, '../seeds/locations.json'), 'utf8')) as Array<{
  id: string;
  cities: City[];
}>;
const citiesById = new Map(provinces.flatMap(({ cities }) => cities.map((city) => [city.id, city] as const)));

export function isMatchingCity(cityId: string, name: string, lat: number, lng: number) {
  const city = citiesById.get(cityId);
  if (!city || city.name !== name) return false;

  const toRadians = (angle: number) => angle * Math.PI / 180;
  const deltaLat = toRadians(lat - city.lat);
  const deltaLng = toRadians(lng - city.lng);
  const distance = Math.sin(deltaLat / 2) ** 2
    + Math.cos(toRadians(lat)) * Math.cos(toRadians(city.lat)) * Math.sin(deltaLng / 2) ** 2;
  const kilometers = 2 * 6_371 * Math.asin(Math.sqrt(Math.min(1, distance)));
  return kilometers <= 30;
}
