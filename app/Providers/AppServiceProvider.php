<?php

namespace App\Providers;

use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\Date;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\ServiceProvider;
use Illuminate\Validation\Rules\Password;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        $this->app->bind(\App\Contracts\Repositories\OfficeRepositoryInterface::class, \App\Repositories\OfficeRepository::class);
        $this->app->bind(\App\Contracts\Repositories\PositionRepositoryInterface::class, \App\Repositories\PositionRepository::class);
        $this->app->bind(\App\Contracts\Repositories\ModelRepositoryInterface::class, \App\Repositories\ModelRepository::class);
        $this->app->bind(\App\Contracts\Repositories\BrandRepositoryInterface::class, \App\Repositories\BrandRepository::class);
        $this->app->bind(\App\Contracts\Repositories\TypeRepositoryInterface::class, \App\Repositories\TypeRepository::class);
        $this->app->bind(\App\Contracts\Repositories\OemRepositoryInterface::class, \App\Repositories\OemRepository::class);
        $this->app->bind(\App\Contracts\Repositories\ClassificationRepositoryInterface::class, \App\Repositories\ClassificationRepository::class);
        $this->app->bind(\App\Contracts\Repositories\ItemRepositoryInterface::class, \App\Repositories\ItemRepository::class);
        $this->app->bind(\App\Contracts\Repositories\CategoryRepositoryInterface::class, \App\Repositories\CategoryRepository::class);
        $this->app->bind(\App\Contracts\Repositories\UnitRepositoryInterface::class, \App\Repositories\UnitRepository::class);
        $this->app->bind(\App\Contracts\Repositories\PropertyRepositoryInterface::class, \App\Repositories\PropertyRepository::class);
        $this->app->bind(\App\Contracts\Repositories\PropertyIssuanceRepositoryInterface::class, \App\Repositories\PropertyIssuanceRepository::class);
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        \Illuminate\Support\Facades\Gate::policy(\App\Models\Office::class, \App\Policies\OfficePolicy::class);
        \Illuminate\Support\Facades\Gate::policy(\App\Models\Position::class, \App\Policies\PositionPolicy::class);
        \Illuminate\Support\Facades\Gate::policy(\App\Models\ItemModel::class, \App\Policies\ModelPolicy::class);
        \Illuminate\Support\Facades\Gate::policy(\App\Models\Brand::class, \App\Policies\BrandPolicy::class);
        \Illuminate\Support\Facades\Gate::policy(\App\Models\ItemType::class, \App\Policies\TypePolicy::class);
        \Illuminate\Support\Facades\Gate::policy(\App\Models\Oem::class, \App\Policies\OemPolicy::class);
        \Illuminate\Support\Facades\Gate::policy(\App\Models\Classification::class, \App\Policies\ClassificationPolicy::class);
        \Illuminate\Support\Facades\Gate::policy(\App\Models\Item::class, \App\Policies\ItemPolicy::class);
        \Illuminate\Support\Facades\Gate::policy(\App\Models\Category::class, \App\Policies\CategoryPolicy::class);
        \Illuminate\Support\Facades\Gate::policy(\App\Models\Unit::class, \App\Policies\UnitPolicy::class);
        \Illuminate\Support\Facades\Gate::policy(\App\Models\Property::class, \App\Policies\PropertyPolicy::class);
        \Illuminate\Support\Facades\Gate::policy(\App\Models\PropertyIssuance::class, \App\Policies\PropertyIssuancePolicy::class);

        $this->configureDefaults();
    }

    /**
     * Configure default behaviors for production-ready applications.
     */
    protected function configureDefaults(): void
    {
        Date::use(CarbonImmutable::class);

        DB::prohibitDestructiveCommands(
            app()->isProduction(),
        );

        Password::defaults(fn (): ?Password => app()->isProduction()
            ? Password::min(12)
                ->mixedCase()
                ->letters()
                ->numbers()
                ->symbols()
                ->uncompromised()
            : null,
        );
    }
}
