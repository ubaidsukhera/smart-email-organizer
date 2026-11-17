import { useEffect, useState } from 'react'

export function Toast() {
  const [message, setMessage] = useState('')
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    let timer
    const show = e => {
      setMessage(e.detail)
      setVisible(true)
      clearTimeout(timer)
      timer = setTimeout(() => setVisible(false), 2400)
    }
    window.addEventListener('toast', show)
    return () => {
      window.removeEventListener('toast', show)
      clearTimeout(timer)
    }
  }, [])

  return <div id="toast" role="status" className={visible ? 'show' : ''}>{message}</div>
}
