'use client'

import { MobileSidebar } from "./sidebar"

export default function Header() {
    return (
        <header className="flex h-14 items-center gap-4 border-b bg-muted/40 px-6 lg:h-[60px]">
            <MobileSidebar />
            <div className="w-full flex-1">
                {/* You can add a search bar or other header elements here */}
            </div>
        </header>
    )
}
