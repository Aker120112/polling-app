'use client'
import { useEffect, useState } from 'react'
import QRCode from 'qrcode'

export function QrCode({ value, size = 256, className }: { value: string; size?: number; className?: string }) {
	const [dataUrl, setDataUrl] = useState<string>('')

	useEffect(() => {
		let active = true
		QRCode.toDataURL(value, { width: size })
			.then(url => {
				if (active) setDataUrl(url)
			})
			.catch(() => {})
		return () => {
			active = false
		}
	}, [value, size])

	if (!dataUrl) return null

	return <img src={dataUrl} width={size} height={size} alt="QR code" className={className} />
}


