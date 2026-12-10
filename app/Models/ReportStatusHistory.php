<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ReportStatusHistory extends Model
{
    protected $fillable = [
        'report_id',
        'user_id',
        'previous_status',
        'new_status',
        'notes',
        'proof_photo',
    ];

    public function report(): BelongsTo
    {
        return $this->belongsTo(Report::class);
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function getProofPhotoUrlAttribute(): ?string
    {
        return Report::resolvePublicUrl($this->proof_photo);
    }
}
