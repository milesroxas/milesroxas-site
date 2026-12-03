'use client'

import dynamic from 'next/dynamic'

/**
 * The drawer (vaul) in its own chunk, for sheets most visitors never open.
 * Call `preloadDrawer` once the page is idle so the first open slides up as
 * if the drawer had shipped with the page.
 */
const load = () => import('./drawer')

export const preloadDrawer = () => void load()

export const Drawer = dynamic(() => load().then((m) => m.Drawer), { ssr: false })
export const DrawerContent = dynamic(() => load().then((m) => m.DrawerContent), { ssr: false })
export const DrawerTitle = dynamic(() => load().then((m) => m.DrawerTitle), { ssr: false })
