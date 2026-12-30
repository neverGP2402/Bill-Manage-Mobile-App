export function getBillImageSourceUrl(imageUrl: string) {
  if (!/^https?:\/\/drive\.google\.com\//i.test(imageUrl)) return imageUrl;

  const fileId = imageUrl.match(/\/file\/d\/([^/?#]+)/i)?.[1]
    ?? imageUrl.match(/[?&]id=([^&#]+)/i)?.[1];
  if (!fileId) return imageUrl;

  const resourceKey = imageUrl.match(/[?&]resourcekey=([^&#]+)/i)?.[1];
  return `https://drive.google.com/uc?export=view&id=${fileId}${resourceKey ? `&resourcekey=${resourceKey}` : ''}`;
}
