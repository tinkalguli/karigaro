# frozen_string_literal: true

# Join model: services a technician is qualified to perform.
class TechnicianService < ApplicationRecord
  belongs_to :technician
  belongs_to :service

  validates :service_id, uniqueness: { scope: :technician_id }
end
