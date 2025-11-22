"use client"

import React, { useEffect } from 'react'
import { useBreadcrumb } from '@/components/breadcrumb-provider'

export default function Page() {
  const { setBreadcrumb } = useBreadcrumb()

  useEffect(() => {
    setBreadcrumb('Dashboard')
  }, [])
  return (
    <>
      <section className="h-full w-full pt-52 relative flex items-center justify-center flex-col">

        <div className="absolute bottom-0 left-0 right-0 top-0 
          bg-[linear-gradient(to_right,#4f4f4f2e_1px,transparent_1px),linear-gradient(to_bottom,#4f4f4f2e_1px,transparent_1px)] 
          bg-size-[4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_110%)]" />
        <p className='text-center text-2xl'>Run your Agency,in one place</p>
        <div className="relative bg-gradient-to-b from-black to-[#6633ee] bg-clip-text text-transparent">
          <h1 className="text-9xl font-bold text-center md:text-[300px]">Plura</h1>
        </div>
        <div className='flex justify-center items-center relative md:mt-[-60px]'>
          <video
            src={"/assets/la-reel--min.mp4"}
            height={1200}
            width={1200}
            className='rounded-2xl'
             loop controls
            />
        </div>
      </section>
    </>
  )
}

