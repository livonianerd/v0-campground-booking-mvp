'use server'

import { prisma } from '@/lib/prisma'
import { revalidatePath } from 'next/cache'

export async function getCampsites() {
  return await prisma.campsite.findMany({
    orderBy: [
      { loop: 'asc' },
      { name: 'asc' }
    ]
  })
}

export async function getCampsite(id: string) {
  return await prisma.campsite.findUnique({
    where: { id }
  })
}

export async function getCampsitesByLoop(loop: string) {
  return await prisma.campsite.findMany({
    where: { loop },
    orderBy: { name: 'asc' }
  })
}

export async function updateCampsiteAvailability(id: string, available: boolean) {
  const campsite = await prisma.campsite.update({
    where: { id },
    data: { available }
  })

  revalidatePath('/admin')
  revalidatePath('/map')
  revalidatePath(`/site/${id}`)
  return campsite
}
