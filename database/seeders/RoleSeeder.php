<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Spatie\Permission\Models\Role;

class RoleSeeder extends Seeder
{
    public function run(): void
    {
        // Create roles for both guards used by the application
        foreach (['web', 'api'] as $guard) {
            Role::firstOrCreate(['name' => 'customer', 'guard_name' => $guard]);
            Role::firstOrCreate(['name' => 'vendor', 'guard_name' => $guard]);
        }

        $this->command->info('Roles seeded: customer, vendor');
    }
}
