import { SignUp } from '@clerk/nextjs'
import { Suspense } from 'react'

export default function Page() {
  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <Suspense>
        <SignUp />
      </Suspense>
    </div>
  )
}