<?php

namespace Database\Seeders;

use App\Models\City;
use App\Models\Property;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // ── Moroccan Cities ──────────────────────────────────────────────────
        $cities = [
            ['name' => 'Casablanca', 'name_ar' => 'الدار البيضاء', 'name_fr' => 'Casablanca', 'name_en' => 'Casablanca', 'latitude' => 33.5731, 'longitude' => -7.5898],
            ['name' => 'Rabat',      'name_ar' => 'الرباط',        'name_fr' => 'Rabat',      'name_en' => 'Rabat',      'latitude' => 33.9716, 'longitude' => -6.8498],
            ['name' => 'Marrakech',  'name_ar' => 'مراكش',         'name_fr' => 'Marrakech',  'name_en' => 'Marrakech',  'latitude' => 31.6295, 'longitude' => -7.9811],
            ['name' => 'Fès',        'name_ar' => 'فاس',           'name_fr' => 'Fès',        'name_en' => 'Fez',        'latitude' => 34.0181, 'longitude' => -5.0078],
            ['name' => 'Tanger',     'name_ar' => 'طنجة',          'name_fr' => 'Tanger',     'name_en' => 'Tangier',    'latitude' => 35.7673, 'longitude' => -5.7998],
            ['name' => 'Agadir',     'name_ar' => 'أكادير',        'name_fr' => 'Agadir',     'name_en' => 'Agadir',     'latitude' => 30.4278, 'longitude' => -9.5981],
            ['name' => 'Meknès',     'name_ar' => 'مكناس',         'name_fr' => 'Meknès',     'name_en' => 'Meknes',     'latitude' => 33.8935, 'longitude' => -5.5473],
            ['name' => 'Oujda',      'name_ar' => 'وجدة',          'name_fr' => 'Oujda',      'name_en' => 'Oujda',      'latitude' => 34.6814, 'longitude' => -1.9086],
            ['name' => 'Tétouan',    'name_ar' => 'تطوان',         'name_fr' => 'Tétouan',    'name_en' => 'Tetouan',    'latitude' => 35.5785, 'longitude' => -5.3684],
            ['name' => 'Safi',       'name_ar' => 'آسفي',          'name_fr' => 'Safi',       'name_en' => 'Safi',       'latitude' => 32.2994, 'longitude' => -9.2372],
            ['name' => 'El Jadida',  'name_ar' => 'الجديدة',       'name_fr' => 'El Jadida',  'name_en' => 'El Jadida',  'latitude' => 33.2549, 'longitude' => -8.5078],
            ['name' => 'Kénitra',    'name_ar' => 'القنيطرة',      'name_fr' => 'Kénitra',    'name_en' => 'Kenitra',    'latitude' => 34.2610, 'longitude' => -6.5802],
        ];

        foreach ($cities as $city) {
            City::create($city);
        }

        // ── Users ────────────────────────────────────────────────────────────
        $admin = User::create([
            'name' => 'Admin ImmoMaroc',
            'email' => 'admin@immomaroc.ma',
            'password' => Hash::make('Admin@1234'),
            'role' => 'admin',
            'status' => 'active',
            'is_verified' => true,
            'city' => 'Casablanca',
            'preferred_language' => 'fr',
        ]);

        $agent = User::create([
            'name' => 'Karim Benali',
            'email' => 'agent@immomaroc.ma',
            'password' => Hash::make('Agent@1234'),
            'role' => 'agent',
            'status' => 'active',
            'is_verified' => true,
            'city' => 'Casablanca',
            'phone' => '+212 6 12 34 56 78',
            'agency_name' => 'Benali Immobilier',
            'preferred_language' => 'fr',
        ]);

        $owner = User::create([
            'name' => 'Fatima Zahra',
            'email' => 'owner@immomaroc.ma',
            'password' => Hash::make('Owner@1234'),
            'role' => 'owner',
            'status' => 'active',
            'is_verified' => true,
            'city' => 'Marrakech',
            'phone' => '+212 6 98 76 54 32',
            'preferred_language' => 'ar',
        ]);

        $client = User::create([
            'name' => 'Mohammed Alami',
            'email' => 'client@immomaroc.ma',
            'password' => Hash::make('Client@1234'),
            'role' => 'client',
            'status' => 'active',
            'city' => 'Rabat',
            'phone' => '+212 6 55 44 33 22',
            'preferred_language' => 'fr',
        ]);

        // ── Sample Properties ────────────────────────────────────────────────
        $properties = [
            [
                'user_id' => $agent->id,
                'title' => 'Appartement moderne au cœur de Casablanca',
                'title_fr' => 'Appartement moderne au cœur de Casablanca',
                'title_ar' => 'شقة عصرية في قلب الدار البيضاء',
                'title_en' => 'Modern apartment in the heart of Casablanca',
                'description' => 'Magnifique appartement entièrement rénové, situé dans le quartier Maarif. Lumineux avec vue sur la ville.',
                'listing_type' => 'sale',
                'property_type' => 'apartment',
                'status' => 'approved',
                'price' => 1200000,
                'area' => 95,
                'bedrooms' => 2,
                'bathrooms' => 2,
                'address' => 'Rue de Verdun, Maarif',
                'city' => 'Casablanca',
                'district' => 'Maarif',
                'latitude' => 33.5893,
                'longitude' => -7.6327,
                'has_elevator' => true,
                'has_balcony' => true,
                'has_security' => true,
                'is_furnished' => false,
                'is_featured' => true,
                'approved_at' => now(),
                'approved_by' => $admin->id,
            ],
            [
                'user_id' => $agent->id,
                'title' => 'Villa avec piscine à Marrakech',
                'title_fr' => 'Villa avec piscine à Marrakech',
                'title_ar' => 'فيلا مع مسبح بمراكش',
                'title_en' => 'Villa with pool in Marrakech',
                'description' => 'Superbe villa avec jardin et piscine dans un quartier résidentiel calme. Prestations haut de gamme.',
                'listing_type' => 'sale',
                'property_type' => 'villa',
                'status' => 'approved',
                'price' => 4500000,
                'area' => 350,
                'bedrooms' => 5,
                'bathrooms' => 4,
                'address' => 'Route de l\'Ourika, Km 5',
                'city' => 'Marrakech',
                'latitude' => 31.5924,
                'longitude' => -8.0126,
                'has_pool' => true,
                'has_garden' => true,
                'has_garage' => true,
                'has_security' => true,
                'is_furnished' => true,
                'is_featured' => true,
                'approved_at' => now(),
                'approved_by' => $admin->id,
            ],
            [
                'user_id' => $owner->id,
                'title' => 'Appartement à louer à Rabat',
                'title_fr' => 'Appartement à louer à Rabat',
                'title_ar' => 'شقة للإيجار بالرباط',
                'title_en' => 'Apartment for rent in Rabat',
                'description' => 'Bel appartement meublé dans le quartier Agdal, proche de toutes commodités.',
                'listing_type' => 'rent',
                'property_type' => 'apartment',
                'status' => 'approved',
                'price' => 8000,
                'area' => 75,
                'bedrooms' => 2,
                'bathrooms' => 1,
                'address' => 'Avenue Fal Ould Oumeir, Agdal',
                'city' => 'Rabat',
                'district' => 'Agdal',
                'latitude' => 33.9797,
                'longitude' => -6.8501,
                'has_balcony' => true,
                'is_furnished' => true,
                'approved_at' => now(),
                'approved_by' => $admin->id,
            ],
            [
                'user_id' => $agent->id,
                'title' => 'Riad traditionnel à Fès Médina',
                'title_fr' => 'Riad traditionnel à Fès Médina',
                'title_ar' => 'رياض تقليدي في مدينة فاس القديمة',
                'title_en' => 'Traditional Riad in Fez Medina',
                'description' => 'Authentique riad entièrement restauré au cœur de la médina de Fès. Patio central avec fontaine.',
                'listing_type' => 'sale',
                'property_type' => 'riad',
                'status' => 'approved',
                'price' => 2800000,
                'area' => 220,
                'bedrooms' => 4,
                'bathrooms' => 3,
                'address' => 'Derb El Miter, Médina',
                'city' => 'Fès',
                'latitude' => 34.0633,
                'longitude' => -4.9739,
                'has_garden' => true,
                'is_featured' => true,
                'approved_at' => now(),
                'approved_by' => $admin->id,
            ],
            [
                'user_id' => $agent->id,
                'title' => 'Local commercial à Tanger',
                'title_fr' => 'Local commercial à Tanger',
                'title_ar' => 'محل تجاري بطنجة',
                'title_en' => 'Commercial space in Tangier',
                'description' => 'Local commercial bien situé sur une artère principale. Idéal pour tout type de commerce.',
                'listing_type' => 'rent',
                'property_type' => 'shop',
                'status' => 'approved',
                'price' => 12000,
                'area' => 80,
                'bedrooms' => 0,
                'bathrooms' => 1,
                'address' => 'Boulevard Mohammed V',
                'city' => 'Tanger',
                'latitude' => 35.7695,
                'longitude' => -5.8337,
                'approved_at' => now(),
                'approved_by' => $admin->id,
            ],
            [
                'user_id' => $owner->id,
                'title' => 'Studio meublé à Agadir',
                'title_fr' => 'Studio meublé à Agadir',
                'title_ar' => 'استوديو مفروش بأكادير',
                'title_en' => 'Furnished studio in Agadir',
                'description' => 'Studio entièrement équipé à 5 minutes de la plage. Idéal pour une location saisonnière ou de courte durée.',
                'listing_type' => 'rent',
                'property_type' => 'studio',
                'status' => 'approved',
                'price' => 4500,
                'area' => 35,
                'bedrooms' => 1,
                'bathrooms' => 1,
                'address' => 'Quartier des Dunes, proche plage',
                'city' => 'Agadir',
                'latitude' => 30.4218,
                'longitude' => -9.5974,
                'has_balcony' => true,
                'has_air_conditioning' => true,
                'is_furnished' => true,
                'approved_at' => now(),
                'approved_by' => $admin->id,
            ],
            [
                'user_id' => $agent->id,
                'title' => 'Appartement en attente d\'approbation',
                'title_fr' => 'Appartement en attente d\'approbation',
                'title_ar' => 'شقة في انتظار الموافقة',
                'title_en' => 'Apartment awaiting approval',
                'description' => 'Appartement à Kénitra en cours de validation.',
                'listing_type' => 'sale',
                'property_type' => 'apartment',
                'status' => 'pending',
                'price' => 650000,
                'area' => 80,
                'bedrooms' => 2,
                'bathrooms' => 1,
                'address' => 'Centre Ville',
                'city' => 'Kénitra',
            ],
        ];

        foreach ($properties as $propertyData) {
            Property::create($propertyData);
        }

        echo "✅ Seeder completed:\n";
        echo "   Admin: admin@immomaroc.ma / Admin@1234\n";
        echo "   Agent: agent@immomaroc.ma / Agent@1234\n";
        echo "   Owner: owner@immomaroc.ma / Owner@1234\n";
        echo "   Client: client@immomaroc.ma / Client@1234\n";
    }
}
