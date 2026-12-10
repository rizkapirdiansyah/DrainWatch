<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Report extends Model
{
    protected $fillable = [
        'title',
        'category',
        'description',
        'photo',
        'latitude',
        'longitude',
        'location_address',
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'latitude' => 'float',
            'longitude' => 'float',
            'completed_at' => 'datetime',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function completedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'completed_by');
    }

    /**
     * Riwayat perubahan status dan catatan penanganan laporan.
     */
    public function statusHistories(): HasMany
    {
        return $this->hasMany(ReportStatusHistory::class)->latest();
    }

    /**
     * Resolve stored public path cleanly and safely against path traversal or double storage prefix.
     */
    public static function resolvePublicUrl(?string $path): ?string
    {
        if (! $path) {
            return null;
        }

        if (str_starts_with($path, 'http://') || str_starts_with($path, 'https://')) {
            return $path;
        }

        $cleanPath = ltrim(str_replace('\\', '/', $path), '/');

        if (str_contains($cleanPath, '..')) {
            return null;
        }

        if (str_starts_with($cleanPath, 'storage/')) {
            $cleanPath = substr($cleanPath, 8);
        }

        return asset('storage/'.$cleanPath);
    }

    /**
     * Get public URL for the initial citizen report photo.
     */
    public function getPhotoUrlAttribute(): ?string
    {
        return self::resolvePublicUrl($this->photo);
    }

    /**
     * Get public URL for the admin repair completion proof photo.
     */
    public function getCompletionPhotoUrlAttribute(): ?string
    {
        return self::resolvePublicUrl($this->completion_photo);
    }
}
