<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class BulkEmail extends Model
{
    protected $fillable = [
        'admin_id', 'subject', 'body', 'recipient_roles', 'sent_count',
    ];

    protected $casts = [
        'recipient_roles' => 'array',
    ];

    public function admin()
    {
        return $this->belongsTo(User::class, 'admin_id');
    }
}
