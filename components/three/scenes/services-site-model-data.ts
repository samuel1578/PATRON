/*
 * Three-free data for the services site model, shared by the scene (lazy
 * chunk) and the services page (eager). One stop per service, in the order
 * the page lists them; the page writes progress = stop index / (stops - 1).
 */

export type SiteModelName = 'house' | 'hotel' | 'school' | 'factory'

export type SiteStop = {
  /** `Service.id` in lib/content/services.ts. */
  serviceId: string
  /** Models this service lights up. */
  models: readonly SiteModelName[]
  /** Camera look-at point (plot units). */
  focus: readonly [x: number, y: number, z: number]
  /** Radius to keep in frame around the focus. */
  radius: number
  elevation: number
  azimuth: number
  /** Crane jib heading in degrees (0 = +x). */
  craneAngle: number
}

export const SITE_STOPS: readonly SiteStop[] = [
  { serviceId: 'residential-construction', models: ['house'], focus: [-11, 1.5, 6], radius: 7, elevation: 28, azimuth: -35, craneAngle: 209 },
  { serviceId: 'commercial-construction', models: ['hotel'], focus: [8, 7, -6], radius: 12, elevation: 22, azimuth: -30, craneAngle: 35 },
  { serviceId: 'institutional-buildings', models: ['school'], focus: [-8, 2, -7], radius: 9, elevation: 30, azimuth: -45, craneAngle: 145 },
  { serviceId: 'industrial-buildings', models: ['factory'], focus: [8, 2.5, 7], radius: 10, elevation: 28, azimuth: -25, craneAngle: -35 },
  { serviceId: 'project-management', models: [], focus: [0, 3, 0], radius: 24, elevation: 48, azimuth: -30, craneAngle: -215 },
  { serviceId: 'renovation-extensions', models: ['house'], focus: [-9, 1.5, 6], radius: 8, elevation: 26, azimuth: -20, craneAngle: -151 },
]

/** Progress (0→1) that selects a service on the site model. */
export function siteProgress(serviceId: string): number | null {
  const index = SITE_STOPS.findIndex((stop) => stop.serviceId === serviceId)
  return index === -1 ? null : index / (SITE_STOPS.length - 1)
}
