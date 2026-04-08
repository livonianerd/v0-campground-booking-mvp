import type { Campsite } from '@/lib/types'

// Helper function to convert DB campsite to app Campsite type
export function toCampsiteType(dbCampsite: any): Campsite {
  return {
    id: dbCampsite.id,
    name: dbCampsite.name,
    loop: dbCampsite.loop,
    type: dbCampsite.type as 'rustic' | '30amp' | '50amp',
    parking: dbCampsite.parking as 'back-in' | 'pull-through',
    power: dbCampsite.power as 'regular' | '30-amp' | '50-amp',
    water: dbCampsite.water as 'pipe' | 'none',
    sewer: dbCampsite.sewer as 'hookup' | 'none',
    mapPosition: {
      row: dbCampsite.mapRow,
      col: dbCampsite.mapCol
    }
  }
}
