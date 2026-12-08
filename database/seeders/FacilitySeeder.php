<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Facility;

class FacilitySeeder extends Seeder
{
    public function run(): void
    {
        $facilities = [
            'Provincial DOH Office',
            'Provincial Health Office',
            'Baco Rural Health Unit',
            'Bansud Rural Health Unit',
            'Bongabong Municipal Health Office',
            'Bulalacao Municipal Health Office',
            'Calapan City Health and Sanitation Department - Main',
            'Calapan City Health and Sanitation Department - North',
            'Calapan City Health and Sanitation Department - South',
            'Gloria Rural Health Unit',
            'Mansalay Rural Health Unit',
            'Naujan Rural Health Unit',
            'Naujan Rural Health Unit West',
            'Pinamalayan Rural Health Unit',
            'Pola Rural Health Unit',
            'Puerto Galera Rural Health Unit',
            'Roxas Rural Health Unit',
            'San Teodoro Rural Health Unit',
            'Socorro Rural Health Unit',
            'Victoria Rural Health Unit',
            'Oriental Mindoro Southern District Hospital',
            'Oriental Mindoro Provincial Hospital',
            'Oriental Mindoro Central District Hospital',
            'Naujan Community Hospital',
            'Bulalacao Community Hospital',
            'Renato Umali Reyes Hospital Of Bongabong',
        ];

        foreach ($facilities as $name) {
            Facility::firstOrCreate([
                'name' => $name,
            ]);
        }
    }
}
