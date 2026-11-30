export const ADMIN_PIN = 'ruchi123';
export const STORE_WHATSAPP = '918989549713';
export const STORE_UPI_ID = 'khotom808@okhdfcbank';

export const FALLBACK_IMAGE = '/images/saree1.jpg';

export const SAMPLE_SAREES = [
  {
    id: 'sample-1',
    name: 'Royal Crimson Banarasi Silk',
    fabric: 'Pure Katan Silk',
    category: 'Bridal',
    price: 6499,
    image: '/images/saree1.jpg'
  },
  {
    id: 'sample-2',
    name: 'Emerald Kanjeevaram Zari',
    fabric: 'Handloom Silk',
    category: 'Silk',
    price: 8999,
    image: '/images/saree2.jpg'
  },
  {
    id: 'sample-3',
    name: 'Traditional Paithani Weave',
    fabric: 'Pure Yeola Silk',
    category: 'Festive',
    price: 7499,
    image: '/images/saree3.jpg'
  }
];

export function compressImageFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const maxWidth = 650;
        const scale = Math.min(1, maxWidth / img.width);
        canvas.width = img.width * scale;
        canvas.height = img.height * scale;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.8));
      };
      img.onerror = reject;
      img.src = event.target.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}
