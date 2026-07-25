# frozen_string_literal: true

class SettingBlueprint < Blueprinter::Base
  identifier :key

  fields :value, :value_type, :description, :updated_at
end
