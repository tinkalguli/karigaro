# frozen_string_literal: true

Rails.application.routes.draw do
  # Health check for load balancers / uptime monitors (UptimeRobot).
  get "up" => "rails/health#show", as: :rails_health_check
  get "sitemap.xml", to: "sitemaps#show", as: :sitemap
  get "robots.txt", to: "robots#show", as: :robots
  get "/googled29a106a7470c6c0.html", to: "seo_verifications#google", format: false

  # --- API (versioned) ---
  namespace :api do
    namespace :v1 do
      # Auth (admin)
      post "auth/login", to: "auth#login"
      get  "auth/me",    to: "auth#me"

      # Public
      resources :cities, only: :index
      resources :services, only: :index
      resource :booking_options, only: :show
      resources :bookings, only: :create
      get "bookings/:number", to: "bookings#show", as: :booking_lookup

      # Admin (JWT protected)
      namespace :admin do
        resource :dashboard, only: :show, controller: :dashboard
        resource :reports, only: :show, controller: :reports
        resources :bookings, only: %i[index show update] do
          member do
            patch :assign_technician
            patch :update_status
          end
        end
        resources :customers, only: %i[index show update]
        resources :services, only: %i[index create update]
        resources :technicians, only: %i[index show create update]
        resources :cities, only: %i[index create update]
        resources :settings, param: :key, only: %i[index update]
      end
    end
  end

  # --- React SPA ---
  # Everything that is not an API, Rails-internal, or Vite path is handled by
  # the React router on the client.
  root "spa#index"
  get "*path", to: "spa#index", constraints: lambda { |request|
    !request.path.start_with?("/api", "/rails", "/vite", "/up") &&
      !request.path.in?(%w[/sitemap.xml /robots.txt]) &&
      !request.path.match?(/\A\/google[a-f0-9]+\.html\z/) &&
      request.format.html?
  }
end
