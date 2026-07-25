# frozen_string_literal: true

# Which services are offered in which city. Lets each city launch with its
# own subset of the catalog without any code changes.
class CreateCityServices < ActiveRecord::Migration[8.0]
  def change
    create_table :city_services do |t|
      t.references :city, null: false, foreign_key: true
      t.references :service, null: false, foreign_key: true
      t.boolean :active, null: false, default: true

      t.timestamps
    end

    add_index :city_services, %i[city_id service_id], unique: true
  end
end
