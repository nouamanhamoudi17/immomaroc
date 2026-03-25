<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;

class VisitRequest extends Model
{
    protected $fillable = ['property_id', 'client_id', 'requested_date', 'status', 'notes', 'rejection_reason'];
    protected $casts = ['requested_date' => 'datetime'];

    public function property() { return $this->belongsTo(Property::class); }
    public function client() { return $this->belongsTo(User::class, 'client_id'); }
}
