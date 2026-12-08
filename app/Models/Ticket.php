<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;


use App\Models\Category;
use App\Models\Department;
use App\Models\User;
use App\Models\Facility;
use App\Models\TicketHistory;
use App\Models\TicketComment;
use App\Models\TicketAttachment;


class Ticket extends Model
{
    use HasFactory;

    protected $fillable = [
    'user_id',
    'email',
    'fullname',
    'facility_id',
    'title',
    'description',
    'category_id',
    'department_id',
    'priority',
    'status',
    'assigned_to',
    'system_error_image',
    'remote_access',
];

    public function category()
    {
        return $this->belongsTo(Category::class);
    }

    public function department()
    {
        return $this->belongsTo(Department::class);
    }

    public function user()
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    public function assignedUser()
    {
        return $this->belongsTo(User::class, 'assigned_to');
    }

    public function histories()
{
    return $this->hasMany(TicketHistory::class)
        ->latest();
}
public function notifications()
{
    return $this->hasMany(Notification::class);
}
public function comments()
{
    return $this->hasMany(TicketComment::class);
}

public function facility()
{
    return $this->belongsTo(Facility::class);
}
public function attachments()
{
    return $this->hasMany(TicketAttachment::class);
}

}