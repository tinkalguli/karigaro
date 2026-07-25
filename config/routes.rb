# frozen_string_literal: true

Rails.application.routes.draw do
  # Health check for load balancers / uptime monitors.
  get "up" => "rails/health#show", as: :rails_health_check

  # --- API (versioned) ---
  namespace :api do
    namespace :v1 do
      # Populated in later phases: sessions, services, bookings, admin, etc.
    end
  end

  # --- React SPA ---
  # Everything that is not an API, Rails-internal, or Vite path is handled by
  # the React router on the client.
  root "spa#index"
  get "*path", to: "spa#index", constraints: lambda { |request|
    !request.path.start_with?("/api", "/rails", "/vite", "/up") && request.format.html?
  }
end
