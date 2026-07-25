# frozen_string_literal: true

# Optional photos a customer attaches to a booking (e.g. the broken switch).
# The binary lives in Active Storage; this row carries metadata.
class CreateBookingPhotos < ActiveRecord::Migration[8.0]
  def change
    create_table :booking_photos do |t|
      t.references :booking, null: false, foreign_key: true
      t.string :caption

      t.timestamps
    end
  end
end
