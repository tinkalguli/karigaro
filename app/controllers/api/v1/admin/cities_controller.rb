# frozen_string_literal: true

module Api
  module V1
    module Admin
      # City management: expansion to a new city is a POST here plus linking
      # services — zero code changes.
      class CitiesController < BaseController
        def index
          render_success(CityBlueprint.render_as_hash(City.order(:name)))
        end

        def create
          city = City.create!(city_params)
          render_success(CityBlueprint.render_as_hash(city), status: :created)
        end

        def update
          city = City.find(params[:id])
          city.update!(city_params)
          render_success(CityBlueprint.render_as_hash(city))
        end

        private

        def city_params
          params.require(:city).permit(:name, :slug, :state, :country, :center_latitude, :center_longitude,
                                       :service_radius_km, :active)
        end
      end
    end
  end
end
