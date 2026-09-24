'use client';

import dynamic from 'next/dynamic';

/**
 * `dynamic(..., { ssr: false })` throws inside a Server Component in the App
 * Router (CLAUDE.md §5), so the hub — which is a Server Component — imports
 * this wrapper instead. Keeping the boundary here also means the shader's code
 * is a separate chunk that the hub's initial HTML never waits on.
 */
const ShaderField = dynamic(() => import('@/components/scenes/ShaderField'), { ssr: false });

export default function ShaderFieldMount() {
  return <ShaderField className="h-full w-full" />;
}
