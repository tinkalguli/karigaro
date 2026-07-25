# frozen_string_literal: true

# Field technicians. Location columns support future live GPS tracking;
# `status` powers availability-aware assignment.
class CreateTechnicians < ActiveRecord::Migration[8.0]
  def change
    create_table :technicians do |t|
      t.references :city, null: false, foreign_key: true
      t.string :full_name, null: false
      t.string :phone, null: false
      t.string :email
      t.jsonb :skills, null: false, default: []
      t.string :status, null: false, default: "offline"
      t.decimal :current_latitude, precision: 10, scale: 6
      t.decimal :current_longitude, precision: 10, scale: 6
      t.datetime :location_updated_at
      t.boolean :active, null: false, default: true
      t.text :notes

      t.timestamps
    end

    add_index :technicians, :phone, unique: true
    add_index :technicians, %i[city_id status]
    add_check_constraint :technicians,
                         "status IN ('available', 'busy', 'offline')",
                         name: "technicians_status_check"
  end
end
