export const prayer = [
    {
        "id": "sabah_sunnet",
        "title": "Sabah Namazı Sünneti",
        "total_rekat": 2,
        "steps": [
            {
                "rekat": 1,
                "reading_list": ["Sübhaneke", "Euzü Besmele", "Fatiha Suresi", "Kafirun Suresi"],
                "display_text": "Fatiha'dan sonra Kafirun Suresi okunur."
            },
            {
                "rekat": 2,
                "reading_list": ["Besmele", "Fatiha Suresi", "İhlas Suresi"],
                "display_text": "Fatiha'dan sonra İhlas Suresi okunur."
            }
        ]
    },
    {
        "id": "sabah_farz",
        "title": "Sabah Namazı Farzı",
        "total_rekat": 2,
        "steps": [
            {
                "rekat": 1,
                "reading_list": ["Kamet", "Niyet", "Sübhaneke", "Fatiha Suresi", "Fil Suresi"],
                "display_text": "Kamet getirilir. Fatiha'dan sonra Fil Suresi okunur."
            },
            {
                "rekat": 2,
                "reading_list": ["Besmele", "Fatiha Suresi", "Kureyş Suresi"],
                "display_text": "Fatiha'dan sonra Kureyş Suresi okunur."
            }
        ]
    },
    {
        "id": "ogle_ilk_sunnet",
        "title": "Öğle Namazı İlk Sünneti",
        "total_rekat": 4,
        "steps": [
            {
                "rekat": 1,
                "reading_list": ["Sübhaneke", "Fatiha Suresi", "Fil Suresi"],
                "display_text": "Fatiha'dan sonra Fil Suresi okunur."
            },
            {
                "rekat": 2,
                "reading_list": ["Fatiha Suresi", "Kureyş Suresi"],
                "display_text": "Fatiha'dan sonra Kureyş Suresi okunur. (Oturuşta sadece Ettehiyyatü)"
            },
            {
                "rekat": 3,
                "reading_list": ["Besmele", "Fatiha Suresi", "Maun Suresi"],
                "display_text": "Ayağa kalkınca Besmele ile Fatiha ve Maun Suresi okunur."
            },
            {
                "rekat": 4,
                "reading_list": ["Fatiha Suresi", "Kevser Suresi"],
                "display_text": "Fatiha'dan sonra Kevser Suresi okunur."
            }
        ]
    },
    {
        "id": "ogle_farz",
        "title": "Öğle Namazı Farzı",
        "total_rekat": 4,
        "steps": [
            {
                "rekat": 1,
                "reading_list": ["Kamet", "Sübhaneke", "Fatiha Suresi", "Kafirun Suresi"],
                "display_text": "Fatiha'dan sonra Kafirun Suresi okunur."
            },
            {
                "rekat": 2,
                "reading_list": ["Fatiha Suresi", "Nasr Suresi"],
                "display_text": "Fatiha'dan sonra Nasr Suresi okunur."
            },
            {
                "rekat": 3,
                "reading_list": ["Sadece Fatiha"],
                "display_text": "Sadece Fatiha okunur. (Zamm-ı sure okunmaz)",
                "is_farz_last_part": true
            },
            {
                "rekat": 4,
                "reading_list": ["Sadece Fatiha"],
                "display_text": "Sadece Fatiha okunur. (Zamm-ı sure okunmaz)",
                "is_farz_last_part": true
            }
        ]
    },
    {
        "id": "ogle_son_sunnet",
        "title": "Öğle Namazı Son Sünneti",
        "total_rekat": 2,
        "steps": [
            {
                "rekat": 1,
                "reading_list": ["Sübhaneke", "Fatiha Suresi", "Tebbet Suresi"],
                "display_text": "Fatiha'dan sonra Tebbet Suresi okunur."
            },
            {
                "rekat": 2,
                "reading_list": ["Fatiha Suresi", "İhlas Suresi"],
                "display_text": "Fatiha'dan sonra İhlas Suresi okunur."
            }
        ]
    },
    {
        "id": "ikindi_sunnet",
        "title": "İkindi Namazı Sünneti",
        "total_rekat": 4,
        "warning_text": "Gayri müekked sünnettir. İlk oturuşta ve 3. rekatın başında farklılık vardır.",
        "steps": [
            {
                "rekat": 1,
                "reading_list": ["Sübhaneke", "Fatiha Suresi", "Felak Suresi"],
                "display_text": "Fatiha'dan sonra Felak Suresi okunur."
            },
            {
                "rekat": 2,
                "reading_list": ["Fatiha Suresi", "Nas Suresi", "Ettehiyyatü", "Salli-Barik"],
                "display_text": "Fatiha'dan sonra Nas Suresi okunur. Oturuşta Ettehiyyatü'den sonra Salli ve Barik okunur."
            },
            {
                "rekat": 3,
                "reading_list": ["Sübhaneke", "Fatiha Suresi", "Fil Suresi"],
                "display_text": "Ayağa kalkınca Sübhaneke okunur, sonra Fatiha ve Fil Suresi okunur."
            },
            {
                "rekat": 4,
                "reading_list": ["Fatiha Suresi", "Kureyş Suresi"],
                "display_text": "Fatiha'dan sonra Kureyş Suresi okunur."
            }
        ]
    },
    {
        "id": "ikindi_farz",
        "title": "İkindi Namazı Farzı",
        "total_rekat": 4,
        "steps": [
            {
                "rekat": 1,
                "reading_list": ["Kamet", "Sübhaneke", "Fatiha Suresi", "Maun Suresi"],
                "display_text": "Fatiha'dan sonra Maun Suresi okunur."
            },
            {
                "rekat": 2,
                "reading_list": ["Fatiha Suresi", "Kevser Suresi"],
                "display_text": "Fatiha'dan sonra Kevser Suresi okunur."
            },
            {
                "rekat": 3,
                "reading_list": ["Sadece Fatiha"],
                "display_text": "Sadece Fatiha okunur.",
                "is_farz_last_part": true
            },
            {
                "rekat": 4,
                "reading_list": ["Sadece Fatiha"],
                "display_text": "Sadece Fatiha okunur.",
                "is_farz_last_part": true
            }
        ]
    },
    {
        "id": "aksam_farz",
        "title": "Akşam Namazı Farzı",
        "total_rekat": 3,
        "steps": [
            {
                "rekat": 1,
                "reading_list": ["Kamet", "Sübhaneke", "Fatiha Suresi", "Kafirun Suresi"],
                "display_text": "Fatiha'dan sonra Kafirun Suresi okunur."
            },
            {
                "rekat": 2,
                "reading_list": ["Fatiha Suresi", "Nasr Suresi"],
                "display_text": "Fatiha'dan sonra Nasr Suresi okunur."
            },
            {
                "rekat": 3,
                "reading_list": ["Sadece Fatiha"],
                "display_text": "Sadece Fatiha okunur. (Sure okunmaz, rükuya gidilir)",
                "is_farz_last_part": true
            }
        ]
    },
    {
        "id": "aksam_sunnet",
        "title": "Akşam Namazı Sünneti",
        "total_rekat": 2,
        "steps": [
            {
                "rekat": 1,
                "reading_list": ["Sübhaneke", "Fatiha Suresi", "Tebbet Suresi"],
                "display_text": "Fatiha'dan sonra Tebbet Suresi okunur."
            },
            {
                "rekat": 2,
                "reading_list": ["Fatiha Suresi", "İhlas Suresi"],
                "display_text": "Fatiha'dan sonra İhlas Suresi okunur."
            }
        ]
    },
    {
        "id": "yatsi_ilk_sunnet",
        "title": "Yatsı Namazı İlk Sünneti",
        "total_rekat": 4,
        "warning_text": "İkindi sünneti gibi kılınır (Gayri Müekked).",
        "steps": [
            {
                "rekat": 1,
                "reading_list": ["Sübhaneke", "Fatiha Suresi", "Felak Suresi"],
                "display_text": "Fatiha'dan sonra Felak Suresi okunur."
            },
            {
                "rekat": 2,
                "reading_list": ["Fatiha Suresi", "Nas Suresi", "Ettehiyyatü", "Salli-Barik"],
                "display_text": "Fatiha'dan sonra Nas Suresi okunur. Oturuşta Salli-Barik de okunur."
            },
            {
                "rekat": 3,
                "reading_list": ["Sübhaneke", "Fatiha Suresi", "Fil Suresi"],
                "display_text": "Ayağa kalkınca Sübhaneke ile başlanır. Fatiha ve Fil okunur."
            },
            {
                "rekat": 4,
                "reading_list": ["Fatiha Suresi", "Kureyş Suresi"],
                "display_text": "Fatiha'dan sonra Kureyş Suresi okunur."
            }
        ]
    },
    {
        "id": "yatsi_farz",
        "title": "Yatsı Namazı Farzı",
        "total_rekat": 4,
        "steps": [
            {
                "rekat": 1,
                "reading_list": ["Kamet", "Sübhaneke", "Fatiha Suresi", "Maun Suresi"],
                "display_text": "Fatiha'dan sonra Maun Suresi okunur."
            },
            {
                "rekat": 2,
                "reading_list": ["Fatiha Suresi", "Kevser Suresi"],
                "display_text": "Fatiha'dan sonra Kevser Suresi okunur."
            },
            {
                "rekat": 3,
                "reading_list": ["Sadece Fatiha"],
                "display_text": "Sadece Fatiha okunur.",
                "is_farz_last_part": true
            },
            {
                "rekat": 4,
                "reading_list": ["Sadece Fatiha"],
                "display_text": "Sadece Fatiha okunur.",
                "is_farz_last_part": true
            }
        ]
    },
    {
        "id": "yatsi_son_sunnet",
        "title": "Yatsı Namazı Son Sünneti",
        "total_rekat": 2,
        "steps": [
            {
                "rekat": 1,
                "reading_list": ["Sübhaneke", "Fatiha Suresi", "Tebbet Suresi"],
                "display_text": "Fatiha'dan sonra Tebbet Suresi okunur."
            },
            {
                "rekat": 2,
                "reading_list": ["Fatiha Suresi", "İhlas Suresi"],
                "display_text": "Fatiha'dan sonra İhlas Suresi okunur."
            }
        ]
    },
    {
        "id": "vitir",
        "title": "Vitir Namazı",
        "total_rekat": 3,
        "steps": [
            {
                "rekat": 1,
                "reading_list": ["Sübhaneke", "Fatiha Suresi", "Felak Suresi"],
                "display_text": "Fatiha'dan sonra Felak Suresi okunur."
            },
            {
                "rekat": 2,
                "reading_list": ["Fatiha Suresi", "Nas Suresi"],
                "display_text": "Fatiha'dan sonra Nas Suresi okunur."
            },
            {
                "rekat": 3,
                "reading_list": ["Fatiha Suresi", "İhlas Suresi", "Tekbir", "Kunut Duaları"],
                "display_text": "Fatiha ve İhlas okunduktan sonra tekbir alınıp Kunut Duaları okunur."
            }
        ]
    },
    {
        "id": "cuma_namazi",
        "title": "Cuma Namazı (Farz)",
        "total_rekat": 2,
        "steps": [
            {
                "rekat": 1,
                "reading_list": ["İmamla Niyet", "Sübhaneke", "İmamı Dinle"],
                "display_text": "İmama uyulur. İmam sesli okur, cemaat susup dinler."
            },
            {
                "rekat": 2,
                "reading_list": ["İmamı Dinle"],
                "display_text": "İmam Fatiha ve sure okur, cemaat dinler."
            }
        ]
    },
    {
        "id": "bayram_namazi",
        "title": "Bayram Namazı",
        "total_rekat": 2,
        "warning_text": "Ekstra tekbirlere dikkat edilmelidir.",
        "steps": [
            {
                "rekat": 1,
                "reading_list": ["Sübhaneke", "3x Tekbir", "İmamı Dinle"],
                "display_text": "Sübhaneke'den sonra eller kaldırılarak 3 defa tekbir alınır. Sonra imam Fatiha ve sure okur."
            },
            {
                "rekat": 2,
                "reading_list": ["İmamı Dinle", "3x Tekbir", "4. Tekbir Rüku"],
                "display_text": "İmam okumayı bitirince, rükuya gitmeden önce eller kaldırılarak 3 defa tekbir alınır."
            }
        ]
    },
    {
        "id": "cenaze_namazi",
        "title": "Cenaze Namazı",
        "total_rekat": 0,
        "warning_text": "Rüku ve Secde yoktur, ayakta kılınır.",
        "steps": [
            {
                "step_no": 1,
                "reading_list": ["1. Tekbir", "Sübhaneke"],
                "display_text": "Niyet edilip tekbir alınır. Sübhaneke 've celle senâük' ilavesiyle okunur."
            },
            {
                "step_no": 2,
                "reading_list": ["2. Tekbir", "Salli-Barik"],
                "display_text": "Eller kaldırılmadan ikinci tekbir alınır. Salli ve Barik duaları okunur."
            },
            {
                "step_no": 3,
                "reading_list": ["3. Tekbir", "Cenaze Duası"],
                "display_text": "Üçüncü tekbir alınır. Cenaze duası (veya Fatiha/Rabbena) okunur."
            },
            {
                "step_no": 4,
                "reading_list": ["4. Tekbir", "Selam"],
                "display_text": "Dördüncü tekbir alınır ve sağa-sola selam verilir."
            }
        ]
    },
    {
        "id": "teravih_blok",
        "title": "Teravih Namazı (4 Rekatlık Blok)",
        "total_rekat": 4,
        "warning_text": "Genellikle 4 rekatta bir selam verilerek kılınır.",
        "steps": [
            {
                "rekat": 1,
                "reading_list": ["Sübhaneke", "Fatiha Suresi", "Fil Suresi"],
                "display_text": "Fatiha'dan sonra Fil Suresi okunur."
            },
            {
                "rekat": 2,
                "reading_list": ["Fatiha Suresi", "Kureyş Suresi", "Salli-Barik"],
                "display_text": "Fatiha'dan sonra Kureyş okunur. Oturuşta Salli-Barik okunur."
            },
            {
                "rekat": 3,
                "reading_list": ["Sübhaneke", "Fatiha Suresi", "Maun Suresi"],
                "display_text": "Ayağa kalkınca Sübhaneke okunur, sonra Fatiha ve Maun."
            },
            {
                "rekat": 4,
                "reading_list": ["Fatiha Suresi", "Kevser Suresi"],
                "display_text": "Fatiha'dan sonra Kevser okunur ve selam verilir."
            }
        ]
    }
]