# frozen_string_literal: true

module Api
  module V1
    module Admin
      # Runtime configuration (tatkal fee, cutoff hour, slots...). Every edit
      # is audit-logged.
      class SettingsController < BaseController
        def index
          Setting.seed_defaults!
          render_success(SettingBlueprint.render_as_hash(Setting.order(:key)))
        end

        def update
          setting = Setting.find_by!(key: params[:key])
          previous = setting.value
          setting.update!(value: params.require(:setting)[:value])
          AuditLog.record!(action: "setting.updated", auditable: setting,
                           changes: { key: setting.key, from: previous, to: setting.value })
          render_success(SettingBlueprint.render_as_hash(setting))
        end
      end
    end
  end
end
