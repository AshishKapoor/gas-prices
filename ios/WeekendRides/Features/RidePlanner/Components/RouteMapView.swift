import SwiftUI
import MapKit

struct RouteMapView: UIViewRepresentable {
    let startCoordinate: CLLocationCoordinate2D
    let destinationCoordinate: CLLocationCoordinate2D
    let waypoints: [Waypoint]

    func makeUIView(context: Context) -> MKMapView {
        let map = MKMapView()
        map.delegate = context.coordinator
        map.overrideUserInterfaceStyle = .dark
        map.isZoomEnabled = true
        map.isScrollEnabled = true
        map.showsCompass = true
        map.showsUserLocation = true
        map.pointOfInterestFilter = .excludingAll
        return map
    }

    func updateUIView(_ uiView: MKMapView, context: Context) {
        uiView.removeAnnotations(uiView.annotations)
        uiView.removeOverlays(uiView.overlays)

        let startPin = MKPointAnnotation()
        startPin.coordinate = startCoordinate
        startPin.title = "Start"

        let destPin = MKPointAnnotation()
        destPin.coordinate = destinationCoordinate
        destPin.title = "Destination"

        uiView.addAnnotations([startPin, destPin])

        let coords = waypoints.isEmpty
            ? [startCoordinate, destinationCoordinate]
            : waypoints.map { CLLocationCoordinate2D(latitude: $0.lat, longitude: $0.lng) }

        let polyline = MKPolyline(coordinates: coords, count: coords.count)
        uiView.addOverlay(polyline)

        let padding = UIEdgeInsets(top: 40, left: 40, bottom: 40, right: 40)
        uiView.setVisibleMapRect(polyline.boundingMapRect, edgePadding: padding, animated: false)
    }

    func makeCoordinator() -> Coordinator { Coordinator() }

    final class Coordinator: NSObject, MKMapViewDelegate {
        func mapView(_ mapView: MKMapView, rendererFor overlay: MKOverlay) -> MKOverlayRenderer {
            guard let polyline = overlay as? MKPolyline else {
                return MKOverlayRenderer(overlay: overlay)
            }
            let renderer = MKPolylineRenderer(polyline: polyline)
            renderer.strokeColor = UIColor(red: 1.0, green: 0.42, blue: 0.0, alpha: 1.0)
            renderer.lineWidth = 4
            renderer.lineCap = .round
            renderer.lineJoin = .round
            return renderer
        }

        func mapView(_ mapView: MKMapView, viewFor annotation: MKAnnotation) -> MKAnnotationView? {
            guard !(annotation is MKUserLocation) else { return nil }
            let view = MKMarkerAnnotationView(annotation: annotation, reuseIdentifier: "pin")
            view.markerTintColor = annotation.title == "Start"
                ? UIColor(red: 1.0, green: 0.42, blue: 0.0, alpha: 1.0)
                : UIColor(red: 0.2, green: 0.6, blue: 1.0, alpha: 1.0)
            view.glyphImage = annotation.title == "Start"
                ? UIImage(systemName: "bicycle")
                : UIImage(systemName: "cup.and.saucer.fill")
            return view
        }
    }
}
