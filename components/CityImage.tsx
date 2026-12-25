import React, { useState } from 'react';
// Postimage returns a removal notice with HTTP 200 for this legacy portrait.
const removedPortrait = 'https://i.postimg.cc/VNS0xmLz/105ba0ae5ed326f2f20975ea2095c809-297224.jpg';

type Props = React.ImgHTMLAttributes<HTMLImageElement> & {
  portrait?: boolean;
  fallback?: string;
};

// Keep the original media slot even when a remote image is unavailable.
export function CityImage({ portrait, fallback, src, alt = '', className = '', ...props }: Props) {
  const [failed, setFailed] = useState<string>();
  if (src && src !== failed && src !== removedPortrait) {
    return <img {...props} className={className} src={src} alt={alt} onError={() => setFailed(src)} />;
  }
  if (portrait) {
    const initials = alt.trim().split(/\s+/).slice(0, 2).map(word => word[0]).join('');
    return <span aria-hidden="true" className={className + ' portrait-placeholder'}>{initials}</span>;
  }
  const image = fallback ?? 'altimgImage2';
  return <img className={className} alt="" src={import.meta.env.BASE_URL+'design/'+image+'.png'}/>;
}
