<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;

class City extends Model
{
    protected $fillable = ['name', 'name_ar', 'name_fr', 'name_en', 'latitude', 'longitude', 'is_active'];
    protected $casts = ['is_active' => 'boolean'];
}
