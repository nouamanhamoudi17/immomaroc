<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;

class RentRequest extends Model
{
    protected $fillable = ['property_id', 'client_id', 'desired_start_date', 'duration_months', 'status', 'message'];
    protected $casts = ['desired_start_date' => 'date'];

    public function property() { return $this->belongsTo(Property::class); }
    public function client() { return $this->belongsTo(User::class, 'client_id'); }
}
