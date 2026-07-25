# frozen_string_literal: true

# A customer-supplied photo attached to a booking (binary in Active Storage).
class BookingPhoto < ApplicationRecord
  MAX_SIZE = 10.megabytes
  ALLOWED_CONTENT_TYPES = %w[image/jpeg image/png image/webp image/heic].freeze

  belongs_to :booking
  has_one_attached :image

  validates :caption, length: { maximum: 200 }
  validate :image_present_and_valid

  private

  def image_present_and_valid
    return errors.add(:image, "must be attached") unless image.attached?

    errors.add(:image, "must be a JPEG, PNG, WebP or HEIC image") unless image.content_type.in?(ALLOWED_CONTENT_TYPES)
    errors.add(:image, "must be smaller than #{MAX_SIZE / 1.megabyte} MB") if image.byte_size > MAX_SIZE
  end
end
