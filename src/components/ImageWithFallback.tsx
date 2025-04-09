// export const ImageWithFallback = ({ src, alt, fallback }) => {
//     const handleError = (e:any) => {
//       e.target.onerror = null; 
//       e.target.src = fallback;
//     };
  
//     return <img src={src} alt={alt} onError={handleError} />;
//   };
  
//   export const UserImageWithFallback = ({ src, alt,key }:{src:string;alt?:string|null,key?:string|null}) => {
//     const handleError = (e:any) => {
//       e.target.onerror = null; 
//       e.target.src = '/images/fallback-user.png'
//     };
  
//     return <img src={src} alt={alt} onError={handleError} key={key} className="w-9 h-9 rounded-md object-cover"
//      loading="lazy"
//     // crossOrigin="anonymous"
//      />;
//   };
  
// import { ImgHTMLAttributes } from 'react';

interface ImageWithFallbackProps {
  src: string;
  alt?: string;
  fallback: string;
}

export const ImageWithFallback = ({ src, alt, fallback }: ImageWithFallbackProps) => {
  const handleError = (e: React.SyntheticEvent<HTMLImageElement, Event>) => {
    const target = e.target as HTMLImageElement;
    target.onerror = null; 
    target.src = fallback;
  };

  return <img src={src} alt={alt} onError={handleError} />;
};

interface UserImageWithFallbackProps {
  src: string;
  alt?: string;
  key?: string;
}

export const UserImageWithFallback = ({ src, alt, key }: UserImageWithFallbackProps) => {
  const handleError = (e: React.SyntheticEvent<HTMLImageElement, Event>) => {
    const target = e.target as HTMLImageElement;
    target.onerror = null; 
    target.src = '/images/fallback-user.png';
  };

  return (
    <img 
      src={src} 
      alt={alt || ''} 
      onError={handleError} 
      key={key} 
      className="w-9 h-9 rounded-md object-cover"
      loading="lazy"
    />
  );
};