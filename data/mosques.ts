import type { Mosque } from '@/components/MosqueCard';

// Sample mosque data
export const SAMPLE_MOSQUES: Mosque[] = [
    {
        id: '1',
        name: 'Sultanahmet Camii',
        description: 'Osmanlı mimarisinin şaheseri, 6 minareli tarihi cami.',
        distance: 400,
        isOpen: true,
        latitude: 41.0054,
        longitude: 28.9768,
        imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/b/b8/Sultan_Ahmed_Mosque_Istanbul_Turkey_retouched.jpg/1200px-Sultan_Ahmed_Mosque_Istanbul_Turkey_retouched.jpg',
    },
    {
        id: '2',
        name: 'Ayasofya-i Kebir',
        description: 'Dünya mimarlık tarihinin en önemli anıtlarından biri.',
        distance: 1200,
        isOpen: true,
        latitude: 41.0086,
        longitude: 28.9802,
        imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/22/Hagia_Sophia_Mars_2013.jpg/1200px-Hagia_Sophia_Mars_2013.jpg',
    },
    {
        id: '3',
        name: 'Süleymaniye Camii',
        description: 'Mimar Sinan\'ın ustalık eseri, İstanbul\'un simgesi.',
        distance: 2500,
        isOpen: true,
        latitude: 41.0162,
        longitude: 28.9639,
        imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/6a/S%C3%BCleymaniye_Mosque_March_2008.JPG/1200px-S%C3%BCleymaniye_Mosque_March_2008.JPG',
    },
    {
        id: '4',
        name: 'Fatih Camii',
        description: 'İstanbul\'un fethinden sonra yapılan ilk büyük cami.',
        distance: 3800,
        isOpen: true,
        latitude: 41.0194,
        longitude: 28.9497,
    },
];
