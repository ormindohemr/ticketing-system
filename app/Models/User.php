<?php

namespace App\Models;

use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use App\Models\Notification;
use App\Models\TicketComment;
use App\Models\Department;
use App\Models\Facility;

class User extends Authenticatable
{
    use HasFactory, Notifiable;

    protected $fillable = [
        'name',
        'email',
        'contact_number',
        'position',
        'department_id',
        'facility_id',
        'password',
        'role',
        'status',
    ];

    protected $hidden = [
        'password',
        'remember_token',
    ];


    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
        ];
    }

    public function notifications()
    {
        return $this->hasMany(Notification::class);
    }

    public function ticketComments()
    {
        return $this->hasMany(TicketComment::class);
    }

    public function department()
    {
        return $this->belongsTo(Department::class);
    }

    public function facility()
    {
        return $this->belongsTo(Facility::class);
    }
}