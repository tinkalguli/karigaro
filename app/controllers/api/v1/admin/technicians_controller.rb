# frozen_string_literal: true

module Api
  module V1
    module Admin
      class TechniciansController < BaseController
        def index
          scope = Technician.includes(:city, :technician_services).order(:full_name)
          scope = scope.where(city_id: params[:city_id]) if params[:city_id].present?
          scope = scope.where(status: params[:status]) if params[:status].present?
          scope = scope.skilled_in(Service.find(params[:service_id])) if params[:service_id].present?
          technicians, meta = paginate(scope)
          render_success(TechnicianBlueprint.render_as_hash(technicians, view: :admin), meta: meta)
        end

        def show
          technician = Technician.includes(:city, :technician_services).find(params[:id])
          jobs = technician.bookings.with_details.recent_first.limit(20)
          render_success(
            {
              technician: TechnicianBlueprint.render_as_hash(technician, view: :admin),
              bookings: BookingBlueprint.render_as_hash(jobs, view: :admin)
            }
          )
        end

        def create
          technician = Technician.create!(technician_params)
          sync_services(technician)
          render_success(TechnicianBlueprint.render_as_hash(technician, view: :admin), status: :created)
        end

        def update
          technician = Technician.find(params[:id])
          technician.update!(technician_params)
          sync_services(technician)
          render_success(TechnicianBlueprint.render_as_hash(technician.reload, view: :admin))
        end

        private

        def technician_params
          params.require(:technician).permit(:full_name, :phone, :email, :status, :active, :city_id, :notes,
                                             skills: [])
        end

        def sync_services(technician)
          return unless params[:service_ids]

          service_ids = Array(params[:service_ids]).map(&:to_i)
          technician.technician_services.where.not(service_id: service_ids).destroy_all
          service_ids.each { |service_id| technician.technician_services.find_or_create_by!(service_id: service_id) }
        end
      end
    end
  end
end
