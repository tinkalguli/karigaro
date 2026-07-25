# frozen_string_literal: true

module Api
  module V1
    module Admin
      # Service catalog management. Creating a service here (plus linking it
      # to cities) is all it takes to launch a new offering — no code changes.
      class ServicesController < BaseController
        def index
          services = Service.ordered
          render_success(ServiceBlueprint.render_as_hash(services, view: :admin))
        end

        def create
          service = Service.create!(service_params)
          link_cities(service)
          render_success(ServiceBlueprint.render_as_hash(service, view: :admin), status: :created)
        end

        def update
          service = Service.find(params[:id])
          service.update!(service_params)
          link_cities(service)
          render_success(ServiceBlueprint.render_as_hash(service, view: :admin))
        end

        private

        def service_params
          permitted = params.require(:service).permit(:name, :slug, :description, :icon, :position, :active,
                                                      examples: [])
          permitted[:slug] = permitted[:slug].presence
          permitted.compact
        end

        def link_cities(service)
          return unless params[:city_ids]

          city_ids = Array(params[:city_ids]).map(&:to_i)
          service.city_services.where.not(city_id: city_ids).destroy_all
          city_ids.each { |city_id| service.city_services.find_or_create_by!(city_id: city_id) }
        end
      end
    end
  end
end
