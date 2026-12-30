import { useEffect } from 'react'

/** 휴대폰 자판이 올라와 화면이 줄어들면, 쓰고 있는 칸이 가려지지 않게 옮긴다. */
export function useKeepInputVisible() {
  useEffect(() => {
    const viewport = window.visualViewport
    const keepVisible = () => {
      const active = document.activeElement
      if (active instanceof HTMLInputElement) active.scrollIntoView({ block: 'center' })
    }
    viewport?.addEventListener('resize', keepVisible)
    return () => viewport?.removeEventListener('resize', keepVisible)
  }, [])
}
