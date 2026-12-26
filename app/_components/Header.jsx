"use client";

import React, { useEffect, useState } from 'react'
import { Button } from '../../components/button'
import Link from 'next/link'
import Image from 'next/image'
import { Show, SignInButton, SignUpButton, UserButton } from '@clerk/nextjs'

function Header() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <div className="flex justify-between items-center p-5 shadow-sm border-b border-white/10 glass sticky top-0 z-50">
      <Link href="/" className="flex items-center gap-2.5 group">
        <Image
          src="/smartlearn-icon.svg"
          alt="SmartLearn AI"
          width={32}
          height={32}
          className="w-8 h-8 rounded-lg shadow-[0_0_16px_rgba(147,51,234,0.45)] group-hover:scale-105 transition-transform"
        />
        <h1 className="text-xl md:text-2xl font-bold gradient-text cursor-pointer">SmartLearn AI</h1>
      </Link>
      <div className='flex gap-4 items-center'>
        {mounted && (
          <>
            <Show when="signed-out">
              <SignInButton mode="modal">
                <Button variant="ghost">Sign In</Button>
              </SignInButton>
              <SignUpButton mode="modal">
                <Button>Sign Up</Button>
              </SignUpButton>
            </Show>
            <Show when="signed-in">
              <Link href="/dashboard">
                <Button variant="ghost">Dashboard</Button>
              </Link>
              <UserButton afterSignOutUrl="/" />
            </Show>
          </>
        )}
      </div>
    </div>
  )
}

export default Header
