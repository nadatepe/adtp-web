import { sql } from "./db";
import type { Job } from "./jobs";

export type Driver = {
  id: string;
  telefon: string;
  arac_tipi: string;
  istikamet: string;
  active: boolean;
  created_at: string;
  updated_at: string;
};

export type DriverInput = {
  telefon: string;
  arac_tipi: string;
  istikamet: string;
};

/** Normalize TR mobile numbers to digits-only international form (90…). */
export function normalizePhone(raw: string): string | null {
  let digits = raw.replace(/[^\d]/g, "");
  if (digits.startsWith("00")) digits = digits.slice(2);
  if (digits.startsWith("0") && digits.length === 11) {
    digits = `90${digits.slice(1)}`;
  }
  if (digits.length === 10 && digits.startsWith("5")) {
    digits = `90${digits}`;
  }
  if (!/^90[5]\d{9}$/.test(digits)) return null;
  return digits;
}

function normalize(input: DriverInput): Required<DriverInput> {
  const telefon = normalizePhone(input.telefon);
  if (!telefon) {
    throw new Error("Geçerli bir cep telefonu girin (örn. 05xx xxx xx xx).");
  }
  const arac_tipi = input.arac_tipi.trim();
  const istikamet = input.istikamet.trim();
  if (!arac_tipi) throw new Error("Araç türü gerekli.");
  if (!istikamet) throw new Error("İstikamet gerekli.");
  return { telefon, arac_tipi, istikamet };
}

function fold(value: string): string {
  return value.toLocaleLowerCase("tr").replace(/\s+/g, " ").trim();
}

/** Loose destination / vehicle match for admin notify lists. */
export function driverMatchesJob(driver: Driver, job: Job): boolean {
  const route = fold(driver.istikamet);
  if (!route) return false;

  const places = [job.yukleme_yeri, job.sevk_yeri]
    .map(fold)
    .filter(Boolean);
  const routeHit = places.some(
    (place) => place.includes(route) || route.includes(place),
  );
  if (!routeHit) return false;

  const driverVehicle = fold(driver.arac_tipi);
  const jobVehicle = fold(job.arac_tipi);
  if (!driverVehicle || !jobVehicle) return true;
  return (
    jobVehicle.includes(driverVehicle) || driverVehicle.includes(jobVehicle)
  );
}

export async function listActiveDrivers(): Promise<Driver[]> {
  return sql<Driver>(
    `select * from drivers where active = true order by updated_at desc`,
  );
}

export async function listAllDrivers(): Promise<Driver[]> {
  return sql<Driver>(`select * from drivers order by updated_at desc`);
}

export async function createDriver(input: DriverInput): Promise<Driver> {
  const data = normalize(input);
  const existing = await sql<Driver>(
    `select * from drivers where telefon = $1 limit 1`,
    [data.telefon],
  );
  if (existing[0]) {
    const rows = await sql<Driver>(
      `update drivers set
        arac_tipi = $2,
        istikamet = $3,
        active = true,
        updated_at = now()
      where telefon = $1
      returning *`,
      [data.telefon, data.arac_tipi, data.istikamet],
    );
    return rows[0];
  }

  const id = crypto.randomUUID();
  const rows = await sql<Driver>(
    `insert into drivers (id, telefon, arac_tipi, istikamet, active)
     values ($1, $2, $3, $4, true)
     returning *`,
    [id, data.telefon, data.arac_tipi, data.istikamet],
  );
  return rows[0];
}

export async function setDriverActive(
  id: string,
  active: boolean,
): Promise<Driver | null> {
  const rows = await sql<Driver>(
    `update drivers set active = $2, updated_at = now() where id = $1 returning *`,
    [id, active],
  );
  return rows[0] ?? null;
}

export async function deleteDriver(id: string): Promise<boolean> {
  const rows = await sql<{ id: string }>(
    `delete from drivers where id = $1 returning id`,
    [id],
  );
  return rows.length > 0;
}

export async function findDriversForJob(job: Job): Promise<Driver[]> {
  const drivers = await listActiveDrivers();
  return drivers.filter((driver) => driverMatchesJob(driver, job));
}
