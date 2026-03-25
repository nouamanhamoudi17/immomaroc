<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('users', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('email')->unique();
            $table->timestamp('email_verified_at')->nullable();
            $table->string('password')->nullable(); // nullable for Google OAuth
            $table->string('phone', 20)->nullable();
            $table->string('avatar')->nullable();
            $table->enum('role', ['admin', 'agent', 'owner', 'client'])->default('client');
            $table->enum('status', ['active', 'inactive', 'pending'])->default('active');
            $table->string('google_id')->nullable();
            $table->string('city')->nullable();
            $table->text('bio')->nullable();
            $table->string('agency_name')->nullable(); // for agents
            $table->string('license_number')->nullable(); // for agents
            $table->boolean('is_verified')->default(false);
            $table->string('preferred_language', 5)->default('fr');
            $table->rememberToken();
            $table->timestamps();
            $table->softDeletes();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('users');
    }
};
