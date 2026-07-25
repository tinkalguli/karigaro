# frozen_string_literal: true

# Cities the platform operates in. Guwahati is seeded first; new cities are
# added as rows (with their own service catalog via city_services) — never
# through code changes.
class CreateCities < ActiveRecord::Migration[8.0]
  def change
    create_table :cities do |t|
      t.string :name, null: false
      t.string :slug, null: false
      t.string :state, null: false
      t.string :country, null: false, default: "India"
      t.decimal :center_latitude, precision: 10, scale: 6
      t.decimal :center_longitude, precision: 10, scale: 6
      t.integer :service_radius_km, null: false, default: 25
      t.boolean :active, null: false, default: true

      t.timestamps
    end

    add_index :cities, :slug, unique: true
    add_index :cities, :active
  end
end
