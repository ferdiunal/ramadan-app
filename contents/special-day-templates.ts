/**
 * Özel Gün Mesaj Şablonları
 * 
 * Bayram, Kandil, Cuma ve diğer özel günler için hazır mesaj şablonları.
 * {isim} placeholder'ı alıcı ismi için kullanılır.
 */

export interface SpecialDayTemplate {
    id: string;
    category: 'resmi' | 'samimi' | 'duygusal' | 'kisa';
    text: string;
}

export interface SpecialDay {
    id: string;
    name: string;
    nameShort: string;
    emoji: string;
    category: 'bayram' | 'kandil' | 'gece' | 'haftalik' | 'ay' | 'diger';
    hijriMonth?: number; // Hicri ay (1-12)
    hijriDay?: number; // Hicri gün
    weekDay?: number; // Haftanın günü (0=Pazar, 5=Cuma)
    templates: SpecialDayTemplate[];
    backgrounds: string[]; // Arka plan renk gradientleri
}

export const SPECIAL_DAYS: SpecialDay[] = [
    // ============ BAYRAMLAR ============
    {
        id: 'ramazan_bayrami',
        name: 'Ramazan Bayramı',
        nameShort: 'Ramazan B.',
        emoji: '🌙',
        category: 'bayram',
        hijriMonth: 10, // Şevval
        hijriDay: 1,
        backgrounds: ['#D4AF37', '#B8860B', '#DAA520'],
        templates: [
            {
                id: 'rb_resmi_1',
                category: 'resmi',
                text: 'Ramazan Bayramınızı en içten dileklerimle kutlar, bu mübarek günlerin sizlere ve ailenize sağlık, mutluluk ve huzur getirmesini temenni ederim.'
            },
            {
                id: 'rb_samimi_1',
                category: 'samimi',
                text: 'Canım {isim}, Ramazan Bayramın kutlu olsun! 🌙 Bu güzel günlerde sevdiklerinle birlikte nice mutlu anlar geçirmeni diliyorum. Bayramın mübarek olsun! ❤️'
            },
            {
                id: 'rb_duygusal_1',
                category: 'duygusal',
                text: 'Sevgili {isim},\n\nBir ay boyunca tuttuğumuz oruçların, ettiğimiz duaların kabul olması dileğiyle... Ramazan Bayramımız mübarek olsun. Rabbim birbirimize hasret bırakmasın. 🤲'
            },
            {
                id: 'rb_kisa_1',
                category: 'kisa',
                text: 'Ramazan Bayramınız mübarek olsun! 🌙✨'
            },
            {
                id: 'rb_kisa_2',
                category: 'kisa',
                text: 'İyi bayramlar! Sağlık ve huzur dolu günler dilerim. 🌙'
            }
        ]
    },
    {
        id: 'kurban_bayrami',
        name: 'Kurban Bayramı',
        nameShort: 'Kurban B.',
        emoji: '🐑',
        category: 'bayram',
        hijriMonth: 12, // Zilhicce
        hijriDay: 10,
        backgrounds: ['#8B4513', '#A0522D', '#CD853F'],
        templates: [
            {
                id: 'kb_resmi_1',
                category: 'resmi',
                text: 'Kurban Bayramınızı tebrik eder, bu mübarek günlerin ailece sağlık, huzur ve mutluluk içinde geçmesini dilerim.'
            },
            {
                id: 'kb_samimi_1',
                category: 'samimi',
                text: 'Canım {isim}, Kurban Bayramın kutlu olsun! 🐑 Kurbanlarımız kabul, dualarımız makbul olsun. Sevdiklerinle güzel bir bayram geçirmeni diliyorum! 🌟'
            },
            {
                id: 'kb_duygusal_1',
                category: 'duygusal',
                text: 'Değerli {isim},\n\nHz. İbrahim\'in teslimiyetini hatırladığımız bu mübarek günlerde kurbanlarımızın kabul olması niyazıyla... Kurban Bayramınız mübarek olsun. 🤲'
            },
            {
                id: 'kb_kisa_1',
                category: 'kisa',
                text: 'Kurban Bayramınız mübarek olsun! 🐑✨'
            }
        ]
    },

    // ============ KANDİLLER ============
    {
        id: 'mevlid_kandili',
        name: 'Mevlid Kandili',
        nameShort: 'Mevlid K.',
        emoji: '🕯️',
        category: 'kandil',
        hijriMonth: 3, // Rebiülevvel
        hijriDay: 12,
        backgrounds: ['#4A90A4', '#5BA3B8', '#6BB6CC'],
        templates: [
            {
                id: 'mk_resmi_1',
                category: 'resmi',
                text: 'Peygamber Efendimiz\'in dünyayı şereflendirdiği bu mübarek gecede, Mevlid Kandilinizi tebrik eder, hayırlara vesile olmasını dilerim.'
            },
            {
                id: 'mk_samimi_1',
                category: 'samimi',
                text: '{isim}, Mevlid Kandilin mübarek olsun! 🕯️ Alemlere rahmet olarak gönderilen Peygamberimizin şefaatine nail olmamız dileğiyle... 💫'
            },
            {
                id: 'mk_kisa_1',
                category: 'kisa',
                text: 'Mevlid Kandiliniz mübarek olsun! 🕯️✨'
            }
        ]
    },
    {
        id: 'regaib_kandili',
        name: 'Regaib Kandili',
        nameShort: 'Regaib K.',
        emoji: '🌟',
        category: 'kandil',
        hijriMonth: 7, // Receb (ilk Cuma gecesi)
        hijriDay: 1, // Yaklaşık (ilk Perşembe→Cuma gecesi)
        backgrounds: ['#6B5B95', '#7B6BA5', '#8B7BB5'],
        templates: [
            {
                id: 'rk_resmi_1',
                category: 'resmi',
                text: 'Regaib Kandilinizi tebrik eder, bu gecenin rahmet ve mağfiret vesilesi olmasını dilerim.'
            },
            {
                id: 'rk_samimi_1',
                category: 'samimi',
                text: '{isim}, Regaib Kandilin mübarek olsun! 🌟 Üç ayların başlangıcı olan bu mübarek gece dualarımızın kabulüne vesile olsun. 🤲'
            },
            {
                id: 'rk_kisa_1',
                category: 'kisa',
                text: 'Regaib Kandiliniz mübarek olsun! 🌟'
            }
        ]
    },
    {
        id: 'mirac_kandili',
        name: 'Miraç Kandili',
        nameShort: 'Miraç K.',
        emoji: '🚀',
        category: 'kandil',
        hijriMonth: 7, // Receb
        hijriDay: 27,
        backgrounds: ['#1E3A5F', '#2E4A6F', '#3E5A7F'],
        templates: [
            {
                id: 'mic_resmi_1',
                category: 'resmi',
                text: 'Peygamber Efendimiz\'in miracına nail olduğu bu mübarek gecede, Miraç Kandilinizi tebrik eder, dualarınızın kabul olmasını dilerim.'
            },
            {
                id: 'mic_samimi_1',
                category: 'samimi',
                text: '{isim}, Miraç Kandilin mübarek olsun! 🚀 Namazın hediye edildiği bu mübarek gecede dualarımız kabul olsun. ✨'
            },
            {
                id: 'mic_kisa_1',
                category: 'kisa',
                text: 'Miraç Kandiliniz mübarek olsun! 🚀✨'
            }
        ]
    },
    {
        id: 'berat_kandili',
        name: 'Berat Kandili',
        nameShort: 'Berat K.',
        emoji: '📜',
        category: 'kandil',
        hijriMonth: 8, // Şaban
        hijriDay: 15,
        backgrounds: ['#2C5530', '#3C6540', '#4C7550'],
        templates: [
            {
                id: 'bk_resmi_1',
                category: 'resmi',
                text: 'Berat Kandilinizi tebrik eder, bu af ve mağfiret gecesinin hayırlara vesile olmasını dilerim.'
            },
            {
                id: 'bk_samimi_1',
                category: 'samimi',
                text: '{isim}, Berat Kandilin mübarek olsun! 📜 Günahlardan arınma gecesi... Rabbim hepimizi affetsin, bağışlasın. 🤲'
            },
            {
                id: 'bk_kisa_1',
                category: 'kisa',
                text: 'Berat Kandiliniz mübarek olsun! 📜✨'
            }
        ]
    },

    // ============ ÖZEL GECELER ============
    {
        id: 'kadir_gecesi',
        name: 'Kadir Gecesi',
        nameShort: 'Kadir G.',
        emoji: '💎',
        category: 'gece',
        hijriMonth: 9, // Ramazan
        hijriDay: 27, // Geleneksel olarak 27. gece
        backgrounds: ['#FFD700', '#FFC200', '#FFB300'],
        templates: [
            {
                id: 'kg_resmi_1',
                category: 'resmi',
                text: 'Bin aydan hayırlı Kadir Gecenizi tebrik eder, bu mübarek gecenin affımıza ve kurtuluşumuza vesile olmasını niyaz ederim.'
            },
            {
                id: 'kg_samimi_1',
                category: 'samimi',
                text: '{isim}, Kadir Gecen mübarek olsun! 💎 Bin aydan hayırlı bu gecede edilen dualar kabul olsun, günahlar affedilsin. 🤲✨'
            },
            {
                id: 'kg_duygusal_1',
                category: 'duygusal',
                text: 'Sevgili {isim},\n\n"Kadir gecesi bin aydan hayırlıdır." Bu mübarek gecede seni de dualarıma dahil ediyorum. Rabbim tüm dualarımızı kabul eylesin. 🌙💫'
            },
            {
                id: 'kg_kisa_1',
                category: 'kisa',
                text: 'Kadir Geceniz mübarek olsun! 💎✨'
            }
        ]
    },

    // ============ HAFTALIK ============
    {
        id: 'cuma',
        name: 'Cuma Günü',
        nameShort: 'Cuma',
        emoji: '🕌',
        category: 'haftalik',
        weekDay: 5, // Cuma
        backgrounds: ['#2E7D32', '#388E3C', '#43A047'],
        templates: [
            {
                id: 'c_resmi_1',
                category: 'resmi',
                text: 'Mübarek Cuma gününüzü tebrik eder, bu günün hayırlara vesile olmasını dilerim.'
            },
            {
                id: 'c_samimi_1',
                category: 'samimi',
                text: 'Hayırlı Cumalar {isim}! 🕌 Duaların kabul, kalplerin huzurla dolsun. 💚'
            },
            {
                id: 'c_samimi_2',
                category: 'samimi',
                text: '{isim}, Cuman mübarek olsun! 🕌 Bu güzel günde seni de dualarıma dahil ediyorum. Hayırlı Cumalar! ✨'
            },
            {
                id: 'c_kisa_1',
                category: 'kisa',
                text: 'Hayırlı Cumalar! 🕌💚'
            },
            {
                id: 'c_kisa_2',
                category: 'kisa',
                text: 'Cumanız mübarek olsun! 🤲'
            }
        ]
    },

    // ============ 3 AYLAR ============
    {
        id: 'receb_baslangici',
        name: 'Receb Ayı Başlangıcı',
        nameShort: 'Receb',
        emoji: '🌙',
        category: 'ay',
        hijriMonth: 7,
        hijriDay: 1,
        backgrounds: ['#5C6BC0', '#7986CB', '#9FA8DA'],
        templates: [
            {
                id: 'rec_samimi_1',
                category: 'samimi',
                text: '{isim}, üç ayların başlangıcı Receb ayın mübarek olsun! 🌙 Ramazan\'a hazırlık sürecimiz hayırlı olsun. 🤲'
            },
            {
                id: 'rec_kisa_1',
                category: 'kisa',
                text: 'Receb ayınız mübarek olsun! Üç aylar hayırlı olsun! 🌙'
            }
        ]
    },
    {
        id: 'saban_baslangici',
        name: 'Şaban Ayı Başlangıcı',
        nameShort: 'Şaban',
        emoji: '🌓',
        category: 'ay',
        hijriMonth: 8,
        hijriDay: 1,
        backgrounds: ['#7E57C2', '#9575CD', '#B39DDB'],
        templates: [
            {
                id: 'sab_samimi_1',
                category: 'samimi',
                text: '{isim}, Şaban ayın mübarek olsun! 🌓 Ramazan\'a bir adım daha yaklaştık. Hazırlıklarımız hayırlı olsun. 🤲'
            },
            {
                id: 'sab_kisa_1',
                category: 'kisa',
                text: 'Şaban ayınız mübarek olsun! 🌓'
            }
        ]
    },
    {
        id: 'ramazan_baslangici',
        name: 'Ramazan Ayı Başlangıcı',
        nameShort: 'Ramazan',
        emoji: '🌙',
        category: 'ay',
        hijriMonth: 9,
        hijriDay: 1,
        backgrounds: ['#D4AF37', '#C5A028', '#B69119'],
        templates: [
            {
                id: 'ram_resmi_1',
                category: 'resmi',
                text: 'On bir ayın sultanı Ramazan ayınızı tebrik eder, bu mübarek ayın rahmet, bereket ve mağfiret vesilesi olmasını dilerim.'
            },
            {
                id: 'ram_samimi_1',
                category: 'samimi',
                text: '{isim}, Ramazan ayın mübarek olsun! 🌙 On bir ayın sultanına kavuştuk. Oruçlarımız, ibadetlerimiz kabul olsun. ✨'
            },
            {
                id: 'ram_duygusal_1',
                category: 'duygusal',
                text: 'Sevgili {isim},\n\nRahmet, mağfiret ve cehennemden kurtuluş ayı başlıyor. Bu mübarek ayda dualarımız kabul, oruçlarımız makbul olsun. Ramazan ayın mübarek olsun! 🌙🤲'
            },
            {
                id: 'ram_kisa_1',
                category: 'kisa',
                text: 'Ramazan ayınız mübarek olsun! 🌙✨'
            }
        ]
    },

    // ============ DİĞER ============
    {
        id: 'asure_gunu',
        name: 'Aşure Günü',
        nameShort: 'Aşure',
        emoji: '🍲',
        category: 'diger',
        hijriMonth: 1, // Muharrem
        hijriDay: 10,
        backgrounds: ['#8D6E63', '#A1887F', '#BCAAA4'],
        templates: [
            {
                id: 'as_samimi_1',
                category: 'samimi',
                text: '{isim}, Aşure Günün mübarek olsun! 🍲 Muharrem ayının on\'uncu günü... Oruçlarımız ve dualarımız kabul olsun. 🤲'
            },
            {
                id: 'as_kisa_1',
                category: 'kisa',
                text: 'Aşure Gününüz mübarek olsun! 🍲'
            }
        ]
    },
    {
        id: 'hicri_yilbasi',
        name: 'Hicri Yılbaşı',
        nameShort: 'Hicri Yılbaşı',
        emoji: '📅',
        category: 'diger',
        hijriMonth: 1, // Muharrem
        hijriDay: 1,
        backgrounds: ['#455A64', '#546E7A', '#607D8B'],
        templates: [
            {
                id: 'hy_samimi_1',
                category: 'samimi',
                text: '{isim}, Hicri Yılbaşın mübarek olsun! 📅 Yeni Hicri yılın hayırlara vesile olması dileğiyle... 🌙'
            },
            {
                id: 'hy_kisa_1',
                category: 'kisa',
                text: 'Hicri Yılbaşınız mübarek olsun! 📅🌙'
            }
        ]
    }
];

// Kategorilere göre filtreleme yardımcı fonksiyonu
export const getSpecialDaysByCategory = (category: SpecialDay['category']): SpecialDay[] => {
    return SPECIAL_DAYS.filter(day => day.category === category);
};

// ID ile özel gün bulma
export const getSpecialDayById = (id: string): SpecialDay | undefined => {
    return SPECIAL_DAYS.find(day => day.id === id);
};

// Şablon kategorileri
export const TEMPLATE_CATEGORIES = [
    { id: 'resmi', label: 'Resmi', emoji: '👔' },
    { id: 'samimi', label: 'Samimi', emoji: '💕' },
    { id: 'duygusal', label: 'Duygusal', emoji: '🥹' },
    { id: 'kisa', label: 'Kısa', emoji: '⚡' },
] as const;

// Özel gün kategorileri
export const SPECIAL_DAY_CATEGORIES = [
    { id: 'bayram', label: 'Bayramlar', emoji: '🎉' },
    { id: 'kandil', label: 'Kandiller', emoji: '🕯️' },
    { id: 'gece', label: 'Özel Geceler', emoji: '🌙' },
    { id: 'haftalik', label: 'Haftalık', emoji: '📅' },
    { id: 'ay', label: '3 Aylar', emoji: '🌓' },
    { id: 'diger', label: 'Diğer', emoji: '✨' },
] as const;
