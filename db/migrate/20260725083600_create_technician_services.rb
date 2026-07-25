# frozen_string_literal: true

# Normalized skill mapping: which services a technician can perform.
# Used to filter assignable technicians per booking.
class CreateTechnicianServices < ActiveRecord::Migration[8.0]
  def change
    create_table :technician_services do |t|
      t.references :technician, null: false, foreign_key: true
      t.references :service, null: false, foreign_key: true

      t.timestamps
    end

    add_index :technician_services, %i[technician_id service_id], unique: true
  end
end
