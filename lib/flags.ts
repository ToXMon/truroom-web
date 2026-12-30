// Feature flags. Set NEXT_PUBLIC_TOUR_3D=0 at build time to hide the 3D tour.
export const FLAGS = { tour_3d: process.env.NEXT_PUBLIC_TOUR_3D !== '0' } as const;
