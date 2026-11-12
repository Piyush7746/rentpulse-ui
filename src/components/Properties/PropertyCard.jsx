import React from 'react'
import { MapPin, DollarSign, Users, Edit, Trash2, Home } from 'lucide-react'
import Card from '../Common/Card'
import Badge from '../Common/Badge'
import Button from '../Common/Button'
import Tooltip from '../Common/Tooltip'
import PropertyPlaceholder from '../Common/PropertyPlaceholder'

const PropertyCard = ({ property, onEdit, onDelete, isReadOnly }) => {
  return (
    <Card className="overflow-hidden group hover:-translate-y-1 transition-all duration-300">
      <div className="h-48 bg-gradient-to-br from-gray-100 to-gray-200 relative overflow-hidden">
        {property.image_url ? (
          <img
            src={property.image_url}
            alt={property.title}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
          />
        ) : (
          <PropertyPlaceholder />
        )}
        <div className="absolute top-4 right-4">
          <Badge variant="glass" className="bg-white/90 backdrop-blur-sm text-slate-800 shadow-sm">
            {property.type}
          </Badge>
        </div>
      </div>

      <div className="p-5">
        <div className="flex justify-between items-start mb-4 gap-3">
          <h3 className="text-lg font-bold text-slate-900 line-clamp-2 flex-1 group-hover:text-primary-600 transition-colors">
            {property.title}
          </h3>
          <div className="flex space-x-1 flex-shrink-0 opacity-80 sm:opacity-100 sm:group-hover:opacity-100 transition-opacity duration-200">
            <Tooltip
              text={isReadOnly ? "Subscription ended. Upgrade to edit." : ""}
              disabled={!isReadOnly}
              position="left"
            >
              <Button
                variant="ghost"
                size="icon"
                onClick={() => !isReadOnly && onEdit(property)}
                className={`h-8 w-8 transition-colors ${isReadOnly
                  ? 'text-gray-300 cursor-not-allowed'
                  : 'text-slate-400 hover:text-primary-600 hover:bg-primary-50'
                  }`}
              >
                <Edit className="h-4 w-4" />
              </Button>
            </Tooltip>

            <Tooltip
              text={isReadOnly ? "Subscription ended. Upgrade to delete." : ""}
              disabled={!isReadOnly}
              position="left"
            >
              <Button
                variant="ghost"
                size="icon"
                onClick={() => !isReadOnly && onDelete(property.id)}
                className={`h-8 w-8 transition-colors ${isReadOnly
                  ? 'text-gray-300 cursor-not-allowed'
                  : 'text-slate-400 hover:text-red-600 hover:bg-red-50'
                  }`}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </Tooltip>
          </div>
        </div>

        <div className="space-y-3">
          <div className="flex items-center text-slate-500">
            <MapPin className="h-4 w-4 mr-2 text-slate-400" />
            <span className="text-sm truncate">{property.street_address || property.address}</span>
          </div>

          <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
            <div className="flex items-center text-emerald-600 font-semibold">
              <DollarSign className="h-4 w-4 mr-1" />
              <span>{property.rent}</span>
              <span className="text-slate-400 font-normal text-sm ml-1">/mo</span>
            </div>

            <div className="flex items-center text-slate-500 text-sm">
              <Users className="h-4 w-4 mr-1.5 text-slate-400" />
              <span>Available</span>
            </div>
          </div>
        </div>
      </div>
    </Card>
  )
}

export default PropertyCard