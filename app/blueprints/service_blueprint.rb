# frozen_string_literal: true

class ServiceBlueprint < Blueprinter::Base
  identifier :id

  fields :name, :slug, :description, :icon, :examples, :position, :active

  view :admin do
    field :created_at
    field :updated_at
  end
end
