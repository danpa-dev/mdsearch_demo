const zipToRegion: Record<string, string> = {
  '60601': 'loop',
  '60603': 'loop',
  '60610': 'near_north',
  '60611': 'near_north',
  '60613': 'north_lakefront',
  '60614': 'north_lakefront',
  '60616': 'south_loop',
  '60618': 'northwest',
  '60622': 'west_town',
  '60625': 'far_north',
  '60640': 'far_north',
  '60647': 'northwest',
  '60657': 'north_lakefront',
  '60661': 'west_loop',
}

const regionDistance: Record<string, Record<string, number>> = {
  loop: {
    loop: 2,
    near_north: 3,
    north_lakefront: 6,
    south_loop: 4,
    northwest: 9,
    west_town: 7,
    far_north: 11,
    west_loop: 4,
  },
  near_north: {
    near_north: 2,
    north_lakefront: 4,
    south_loop: 6,
    northwest: 8,
    west_town: 6,
    far_north: 10,
    west_loop: 5,
    loop: 3,
  },
  north_lakefront: {
    north_lakefront: 3,
    south_loop: 9,
    northwest: 6,
    west_town: 7,
    far_north: 8,
    west_loop: 8,
    loop: 6,
    near_north: 4,
  },
  south_loop: {
    south_loop: 3,
    northwest: 11,
    west_town: 9,
    far_north: 14,
    west_loop: 7,
    loop: 4,
    near_north: 6,
    north_lakefront: 9,
  },
  northwest: {
    northwest: 4,
    west_town: 5,
    far_north: 6,
    west_loop: 8,
    loop: 9,
    near_north: 8,
    north_lakefront: 6,
    south_loop: 11,
  },
  west_town: {
    west_town: 3,
    far_north: 9,
    west_loop: 5,
    loop: 7,
    near_north: 6,
    north_lakefront: 7,
    south_loop: 9,
    northwest: 5,
  },
  far_north: {
    far_north: 3,
    west_loop: 12,
    loop: 11,
    near_north: 10,
    north_lakefront: 8,
    south_loop: 14,
    northwest: 6,
    west_town: 9,
  },
  west_loop: {
    west_loop: 2,
    loop: 4,
    near_north: 5,
    north_lakefront: 8,
    south_loop: 7,
    northwest: 8,
    west_town: 5,
    far_north: 12,
  },
}

const fallbackDistance = (zipA: string, zipB: string): number => {
  const a = Number.parseInt(zipA, 10)
  const b = Number.parseInt(zipB, 10)

  if (Number.isNaN(a) || Number.isNaN(b)) {
    return 25
  }

  return Math.min(30, Math.max(2, Math.abs(a - b) / 18))
}

export const estimateDistanceMiles = (patientZip: string, providerZip: string): number => {
  const patientRegion = zipToRegion[patientZip]
  const providerRegion = zipToRegion[providerZip]

  if (patientRegion && providerRegion) {
    const miles = regionDistance[patientRegion]?.[providerRegion]
    if (typeof miles === 'number') {
      return miles
    }
  }

  return fallbackDistance(patientZip, providerZip)
}
