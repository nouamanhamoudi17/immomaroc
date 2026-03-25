<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('properties', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->onDelete('cascade');
            $table->string('title');
            $table->string('title_ar')->nullable();
            $table->string('title_fr')->nullable();
            $table->string('title_en')->nullable();
            $table->text('description')->nullable();
            $table->text('description_ar')->nullable();
            $table->text('description_fr')->nullable();
            $table->text('description_en')->nullable();
            $table->enum('listing_type', ['rent', 'sale'])->default('sale');
            $table->enum('property_type', [
                'apartment', 'villa', 'house', 'shop', 'office',
                'land', 'warehouse', 'riad', 'studio', 'duplex'
            ])->default('apartment');
            $table->enum('status', ['pending', 'approved', 'rejected', 'sold', 'rented', 'inactive'])->default('pending');
            $table->decimal('price', 12, 2);
            $table->string('price_currency', 3)->default('MAD');
            $table->boolean('price_negotiable')->default(false);
            $table->decimal('area', 10, 2); // m²
            $table->integer('bedrooms')->default(0);
            $table->integer('bathrooms')->default(0);
            $table->integer('floors')->nullable();
            $table->integer('floor_number')->nullable();
            $table->integer('parking_spaces')->default(0);
            $table->year('year_built')->nullable();
            // Location
            $table->string('address');
            $table->string('city');
            $table->string('district')->nullable();
            $table->string('zip_code', 10)->nullable();
            $table->decimal('latitude', 10, 8)->nullable();
            $table->decimal('longitude', 11, 8)->nullable();
            // Features
            $table->boolean('has_pool')->default(false);
            $table->boolean('has_garden')->default(false);
            $table->boolean('has_garage')->default(false);
            $table->boolean('has_elevator')->default(false);
            $table->boolean('has_security')->default(false);
            $table->boolean('has_balcony')->default(false);
            $table->boolean('has_terrace')->default(false);
            $table->boolean('has_air_conditioning')->default(false);
            $table->boolean('is_furnished')->default(false);
            // Media
            $table->string('video_url')->nullable();
            $table->string('virtual_tour_url')->nullable();
            // Stats
            $table->integer('views_count')->default(0);
            $table->integer('favorites_count')->default(0);
            $table->boolean('is_featured')->default(false);
            $table->timestamp('approved_at')->nullable();
            $table->foreignId('approved_by')->nullable()->constrained('users');
            $table->timestamps();
            $table->softDeletes();

            $table->index(['city', 'listing_type', 'status']);
            $table->index(['property_type', 'status']);
            $table->index(['price', 'status']);
            $table->fullText(['title', 'description', 'address', 'city']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('properties');
    }
};
